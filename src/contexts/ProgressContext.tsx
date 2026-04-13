import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
  earned: boolean;
  earnedAt?: string;
}

export interface QuizResult {
  moduleId: string;
  score: number;
  total: number;
  timestamp: string;
  type: 'pre' | 'post';
}

export interface GameScore {
  gameId: string;
  score: number;
  maxScore: number;
  timestamp: string;
}

interface ProgressState {
  completedModules: string[];
  quizResults: QuizResult[];
  gameScores: GameScore[];
  badges: Badge[];
  totalPoints: number;
}

interface ProgressContextType extends ProgressState {
  completeModule: (moduleId: string) => void;
  addQuizResult: (result: QuizResult) => void;
  addGameScore: (score: GameScore) => void;
  earnBadge: (badgeId: string) => void;
  getModuleImprovement: (moduleId: string) => number | null;
}

const defaultBadges: Badge[] = [
  { id: 'phishing-hunter', name: 'Phishing Hunter', icon: '🎣', description: 'Complete the Phishing module', earned: false },
  { id: 'password-master', name: 'Password Master', icon: '🔑', description: 'Score 100% on Password Builder', earned: false },
  { id: 'firewall-defender', name: 'Firewall Defender', icon: '🛡️', description: 'Win the Network Defense game', earned: false },
  { id: 'social-engineer', name: 'Social Sleuth', icon: '🧠', description: 'Complete Social Engineering module', earned: false },
  { id: 'quick-learner', name: 'Quick Learner', icon: '⚡', description: 'Complete 3 modules', earned: false },
  { id: 'cyber-warrior', name: 'Cyber Warrior', icon: '⚔️', description: 'Earn 500 total points', earned: false },
];

const STORAGE_KEY = 'cyberarena-progress';

const defaultState: ProgressState = {
  completedModules: [],
  quizResults: [],
  gameScores: [],
  badges: defaultBadges,
  totalPoints: 0,
};

const ProgressContext = createContext<ProgressContextType | undefined>(undefined);

function loadState(): ProgressState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return { ...defaultState, ...parsed, badges: defaultBadges.map(b => {
        const saved = parsed.badges?.find((sb: Badge) => sb.id === b.id);
        return saved ? { ...b, earned: saved.earned, earnedAt: saved.earnedAt } : b;
      })};
    }
  } catch {}
  return defaultState;
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProgressState>(loadState);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const completeModule = (moduleId: string) => {
    setState(prev => {
      if (prev.completedModules.includes(moduleId)) return prev;
      const newState = {
        ...prev,
        completedModules: [...prev.completedModules, moduleId],
        totalPoints: prev.totalPoints + 50,
      };
      return newState;
    });
  };

  const addQuizResult = (result: QuizResult) => {
    setState(prev => ({
      ...prev,
      quizResults: [...prev.quizResults, result],
      totalPoints: prev.totalPoints + result.score * 10,
    }));
  };

  const addGameScore = async (score: GameScore) => {
    setState(prev => ({
      ...prev,
      gameScores: [...prev.gameScores, score],
      totalPoints: prev.totalPoints + score.score,
    }));

    // Save to leaderboard if logged in
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from('leaderboard').insert({
          user_id: user.id,
          game_name: score.gameId,
          score: score.score,
        });
        // Update profile total
        await supabase.from('profiles').update({
          total_points: state.totalPoints + score.score,
          games_played: state.gameScores.length + 1,
        }).eq('user_id', user.id);
      }
    } catch (e) {
      // Non-critical — local state already updated
    }
  };

  const earnBadge = (badgeId: string) => {
    setState(prev => ({
      ...prev,
      badges: prev.badges.map(b =>
        b.id === badgeId ? { ...b, earned: true, earnedAt: new Date().toISOString() } : b
      ),
    }));
  };

  const getModuleImprovement = (moduleId: string): number | null => {
    const results = state.quizResults.filter(r => r.moduleId === moduleId);
    const pre = results.filter(r => r.type === 'pre');
    const post = results.filter(r => r.type === 'post');
    if (pre.length === 0 || post.length === 0) return null;
    const preAvg = pre.reduce((a, b) => a + (b.score / b.total), 0) / pre.length;
    const postAvg = post.reduce((a, b) => a + (b.score / b.total), 0) / post.length;
    return Math.round((postAvg - preAvg) * 100);
  };

  return (
    <ProgressContext.Provider value={{
      ...state, completeModule, addQuizResult, addGameScore, earnBadge, getModuleImprovement,
    }}>
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used within ProgressProvider');
  return ctx;
}
