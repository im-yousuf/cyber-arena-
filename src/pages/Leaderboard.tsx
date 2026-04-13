import { useEffect, useState } from 'react';
import { Trophy, Medal, Crown, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface LeaderboardEntry {
  username: string;
  total_score: number;
  games_count: number;
}

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    fetchLeaderboard();
  }, [filter]);

  const fetchLeaderboard = async () => {
    setLoading(true);

    let query = supabase
      .from('leaderboard')
      .select('user_id, game_name, score');

    if (filter !== 'all') {
      query = query.eq('game_name', filter);
    }

    const { data: scores } = await query;

    if (!scores || scores.length === 0) {
      setEntries([]);
      setLoading(false);
      return;
    }

    // Aggregate by user
    const userMap = new Map<string, { total: number; count: number }>();
    scores.forEach((s) => {
      const existing = userMap.get(s.user_id) || { total: 0, count: 0 };
      userMap.set(s.user_id, { total: existing.total + s.score, count: existing.count + 1 });
    });

    // Fetch usernames
    const userIds = Array.from(userMap.keys());
    const { data: profiles } = await supabase
      .from('profiles')
      .select('user_id, username')
      .in('user_id', userIds);

    const usernameMap = new Map<string, string>();
    profiles?.forEach(p => usernameMap.set(p.user_id, p.username));

    const results: LeaderboardEntry[] = Array.from(userMap.entries())
      .map(([uid, data]) => ({
        username: usernameMap.get(uid) || 'Unknown',
        total_score: data.total,
        games_count: data.count,
      }))
      .sort((a, b) => b.total_score - a.total_score)
      .slice(0, 50);

    setEntries(results);
    setLoading(false);
  };

  const gameFilters = [
    { value: 'all', label: 'All Games' },
    { value: 'phishing', label: 'Phishing' },
    { value: 'password', label: 'Password' },
    { value: 'social', label: 'Social Eng.' },
    { value: 'trivia', label: 'Trivia' },
    { value: 'network', label: 'Network' },
  ];

  const rankIcon = (i: number) => {
    if (i === 0) return <Crown className="h-5 w-5 text-neon-orange" />;
    if (i === 1) return <Medal className="h-5 w-5 text-muted-foreground" />;
    if (i === 2) return <Medal className="h-5 w-5 text-neon-orange/60" />;
    return <span className="text-xs text-muted-foreground font-mono w-5 text-center">{i + 1}</span>;
  };

  return (
    <div className="min-h-screen pt-20 pb-16 px-4">
      <div className="container mx-auto max-w-3xl">
        <div className="flex items-center gap-3 mb-2">
          <Trophy className="h-8 w-8 text-neon-orange" />
          <h1 className="font-display text-3xl font-bold text-foreground">LEADER<span className="text-primary">BOARD</span></h1>
        </div>
        <p className="text-muted-foreground mb-6">Top cyber defenders ranked by score.</p>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-6">
          {gameFilters.map(f => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`px-4 py-2 rounded-lg text-xs font-display font-bold tracking-wider transition-all ${
                filter === f.value
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted/30 text-muted-foreground border border-border hover:border-primary/50'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-8 w-8 text-primary animate-spin" />
          </div>
        ) : entries.length === 0 ? (
          <div className="glass-panel p-12 text-center">
            <Trophy className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-30" />
            <p className="text-muted-foreground font-display">No scores yet. Be the first!</p>
          </div>
        ) : (
          <div className="glass-panel overflow-hidden">
            <div className="grid grid-cols-[auto_1fr_auto_auto] gap-4 p-4 border-b border-border text-xs text-muted-foreground font-mono uppercase">
              <span>Rank</span>
              <span>Player</span>
              <span>Games</span>
              <span>Score</span>
            </div>
            {entries.map((entry, i) => (
              <div
                key={i}
                className={`grid grid-cols-[auto_1fr_auto_auto] gap-4 items-center p-4 border-b border-border/50 transition-colors hover:bg-muted/20 ${
                  i === 0 ? 'bg-neon-orange/5' : ''
                }`}
              >
                <div className="flex items-center justify-center w-8">{rankIcon(i)}</div>
                <span className="text-sm font-display font-bold text-foreground truncate">{entry.username}</span>
                <span className="text-xs text-muted-foreground font-mono">{entry.games_count}</span>
                <span className="text-sm font-display font-bold text-primary">{entry.total_score}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
