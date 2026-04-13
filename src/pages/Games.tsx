import { useState, useEffect } from 'react';
import { Gamepad2, Mail, Key, Brain, CheckCircle, XCircle, RefreshCw, Loader2, Zap, Shield, BookOpen, ArrowLeft } from 'lucide-react';
import { useProgress } from '@/contexts/ProgressContext';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { getPhishingEmails, getSocialScenarios, type PhishingEmail, type SocialScenario, type QuizQuestion } from '@/lib/api/quizApi';
import { allTopics } from '@/lib/api/learnApi';
import { getTopicQuestions } from '@/lib/data/topicQuestions';
import NetworkDefenseGame from '@/components/NetworkDefenseGame';

/* ========== PHISHING DETECTOR ========== */
function PhishingGame() {
  const [emails, setEmails] = useState<PhishingEmail[]>([]);
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState<boolean | null>(null);
  const [done, setDone] = useState(false);
  const { addGameScore, earnBadge } = useProgress();

  useEffect(() => { setEmails(getPhishingEmails(7)); }, []);

  if (emails.length === 0) return <Loader2 className="h-6 w-6 text-primary animate-spin mx-auto" />;

  const email = emails[current];

  const answer = (isPhishing: boolean) => {
    const correct = isPhishing === email.isPhishing;
    if (correct) setScore(s => s + 1);
    setAnswered(correct);
    setTimeout(() => {
      setAnswered(null);
      if (current < emails.length - 1) {
        setCurrent(c => c + 1);
      } else {
        const finalScore = score + (correct ? 1 : 0);
        setDone(true);
        addGameScore({ gameId: 'phishing', score: Math.round((finalScore / emails.length) * 100), maxScore: 100, timestamp: new Date().toISOString() });
        if (finalScore >= Math.ceil(emails.length * 0.8)) earnBadge('phishing-hunter');
      }
    }, 1500);
  };

  const reset = () => { setEmails(getPhishingEmails(7)); setCurrent(0); setScore(0); setDone(false); setAnswered(null); };

  if (done) {
    return (
      <div className="text-center py-8">
        <h3 className="font-display text-2xl font-bold text-foreground mb-2">Game Complete!</h3>
        <p className="text-4xl font-display font-black text-primary mb-2">{score}/{emails.length}</p>
        <p className="text-muted-foreground mb-4">emails correctly identified</p>
        <button onClick={reset} className="inline-flex items-center gap-2 px-6 py-2 rounded bg-primary text-primary-foreground font-display text-xs font-bold tracking-wider">
          <RefreshCw className="h-3 w-3" /> PLAY AGAIN (NEW QUESTIONS)
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <span className="text-xs text-muted-foreground font-mono">Email {current + 1}/{emails.length}</span>
        <span className="text-xs text-primary font-mono">Score: {score}</span>
      </div>
      <div className="bg-muted/30 rounded-lg border border-border p-4">
        <div className="text-xs text-muted-foreground mb-1">From: <span className="text-foreground font-mono">{email.from}</span></div>
        <div className="text-xs text-muted-foreground mb-2">Subject: <span className="text-foreground font-medium">{email.subject}</span></div>
        <div className="neon-line my-2" />
        <p className="text-sm text-muted-foreground mt-2">{email.body}</p>
      </div>

      {answered !== null && (
        <div className={`mt-3 p-3 rounded text-sm flex items-center gap-2 ${answered ? 'bg-secondary/10 text-secondary' : 'bg-destructive/10 text-destructive'}`}>
          {answered ? <CheckCircle className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
          {answered ? 'Correct!' : 'Wrong!'} {email.isPhishing && email.clues.length > 0 && `Clues: ${email.clues.join(', ')}`}
        </div>
      )}

      {answered === null && (
        <div className="flex gap-3 mt-4">
          <button onClick={() => answer(true)} className="flex-1 py-3 rounded-lg border border-destructive text-destructive font-display text-xs font-bold tracking-wider hover:bg-destructive/10 transition-all">
            🚨 PHISHING
          </button>
          <button onClick={() => answer(false)} className="flex-1 py-3 rounded-lg border border-secondary text-secondary font-display text-xs font-bold tracking-wider hover:bg-secondary/10 transition-all">
            ✅ LEGITIMATE
          </button>
        </div>
      )}
    </div>
  );
}

/* ========== PASSWORD STRENGTH ========== */
function PasswordGame() {
  const [password, setPassword] = useState('');
  const { addGameScore, earnBadge } = useProgress();

  const checks = [
    { label: '8+ characters', pass: password.length >= 8 },
    { label: 'Uppercase letter', pass: /[A-Z]/.test(password) },
    { label: 'Lowercase letter', pass: /[a-z]/.test(password) },
    { label: 'Number', pass: /[0-9]/.test(password) },
    { label: 'Special character', pass: /[^A-Za-z0-9]/.test(password) },
    { label: '12+ characters', pass: password.length >= 12 },
  ];
  const passed = checks.filter(c => c.pass).length;
  const strength = Math.round((passed / checks.length) * 100);
  const entropy = Math.round(password.length * Math.log2(
    ((/[a-z]/.test(password) ? 26 : 0) + (/[A-Z]/.test(password) ? 26 : 0) +
    (/[0-9]/.test(password) ? 10 : 0) + (/[^A-Za-z0-9]/.test(password) ? 32 : 0)) || 1
  ));

  const label = strength < 33 ? 'Weak' : strength < 66 ? 'Medium' : strength < 100 ? 'Strong' : 'Excellent';
  const color = strength < 33 ? 'bg-destructive' : strength < 66 ? 'bg-neon-orange' : strength < 100 ? 'bg-primary' : 'bg-secondary';

  const handleScore = () => {
    addGameScore({ gameId: 'password', score: strength, maxScore: 100, timestamp: new Date().toISOString() });
    if (strength === 100) earnBadge('password-master');
  };

  return (
    <div>
      <div className="mb-4">
        <label className="text-xs text-muted-foreground font-mono block mb-2">Enter a password:</label>
        <input
          type="text"
          value={password}
          onChange={e => setPassword(e.target.value)}
          className="w-full bg-muted/30 border border-border rounded-lg px-4 py-3 text-foreground font-mono text-sm focus:outline-none focus:border-primary transition-colors"
          placeholder="Try creating a strong password..."
        />
      </div>

      {password && (
        <>
          <div className="flex items-center gap-3 mb-3">
            <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
              <div className={`h-full ${color} transition-all duration-300`} style={{ width: `${strength}%` }} />
            </div>
            <span className={`text-xs font-display font-bold ${strength >= 66 ? 'text-secondary' : strength >= 33 ? 'text-neon-orange' : 'text-destructive'}`}>
              {label}
            </span>
          </div>

          <div className="text-xs text-muted-foreground mb-3 font-mono">
            Entropy: ~{entropy} bits {entropy >= 60 ? '🔒' : entropy >= 40 ? '🔑' : '⚠️'}
          </div>

          <div className="grid grid-cols-2 gap-2 mb-4">
            {checks.map((c, i) => (
              <div key={i} className={`text-xs flex items-center gap-1 ${c.pass ? 'text-secondary' : 'text-muted-foreground'}`}>
                {c.pass ? <CheckCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />} {c.label}
              </div>
            ))}
          </div>

          <button onClick={handleScore} className="px-6 py-2 rounded bg-primary text-primary-foreground font-display text-xs font-bold tracking-wider hover:shadow-[0_0_15px_hsl(var(--neon-cyan)/0.3)] transition-all">
            SAVE SCORE
          </button>
        </>
      )}
    </div>
  );
}

/* ========== SOCIAL ENGINEERING GAME ========== */
function SocialEngineeringGame() {
  const [scenarios, setScenarios] = useState<SocialScenario[]>([]);
  const [current, setCurrent] = useState(0);
  const [totalRisk, setTotalRisk] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const { addGameScore, earnBadge } = useProgress();

  useEffect(() => { setScenarios(getSocialScenarios(5)); }, []);

  if (scenarios.length === 0) return <Loader2 className="h-6 w-6 text-primary animate-spin mx-auto" />;

  const scenario = scenarios[current];

  const choose = (idx: number) => {
    setSelected(idx);
    const risk = scenario.options[idx].risk;
    const newTotal = totalRisk + risk;
    setTotalRisk(newTotal);

    setTimeout(() => {
      setSelected(null);
      if (current < scenarios.length - 1) {
        setCurrent(c => c + 1);
      } else {
        setDone(true);
        const score = Math.max(0, 100 - Math.round(newTotal / scenarios.length));
        addGameScore({ gameId: 'social', score, maxScore: 100, timestamp: new Date().toISOString() });
        if (score >= 80) earnBadge('social-engineer');
      }
    }, 2500);
  };

  const reset = () => { setScenarios(getSocialScenarios(5)); setCurrent(0); setTotalRisk(0); setDone(false); setSelected(null); };

  if (done) {
    const finalScore = Math.max(0, 100 - Math.round(totalRisk / scenarios.length));
    return (
      <div className="text-center py-8">
        <h3 className="font-display text-2xl font-bold text-foreground mb-2">Assessment Complete!</h3>
        <p className="text-4xl font-display font-black text-primary mb-1">{finalScore}%</p>
        <p className="text-muted-foreground mb-4">security awareness score</p>
        <button onClick={reset} className="inline-flex items-center gap-2 px-6 py-2 rounded bg-primary text-primary-foreground font-display text-xs font-bold tracking-wider">
          <RefreshCw className="h-3 w-3" /> PLAY AGAIN (NEW SCENARIOS)
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <span className="text-xs text-muted-foreground font-mono">Scenario {current + 1}/{scenarios.length}</span>
      </div>
      <div className="bg-muted/30 rounded-lg border border-border p-4 mb-4">
        <p className="text-sm text-foreground">{scenario.situation}</p>
      </div>
      <div className="space-y-2">
        {scenario.options.map((opt, i) => (
          <button
            key={i}
            disabled={selected !== null}
            onClick={() => choose(i)}
            className={`w-full text-left text-sm px-4 py-3 rounded-lg border transition-all ${
              selected === i
                ? opt.risk === 0 ? 'border-secondary bg-secondary/10 text-secondary'
                : opt.risk <= 40 ? 'border-neon-orange bg-neon-orange/10 text-neon-orange'
                : 'border-destructive bg-destructive/10 text-destructive'
                : 'border-border text-muted-foreground hover:border-primary hover:text-foreground'
            }`}
          >
            {opt.text}
            {selected === i && <p className="text-xs mt-1 opacity-80">{opt.feedback}</p>}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ========== CYBER TRIVIA GAME (TOPIC-BASED) ========== */
function CyberTriviaGame() {
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const { addGameScore } = useProgress();

  const startQuiz = (topicId: string) => {
    setSelectedTopic(topicId);
    const qs = getTopicQuestions(topicId, 10);
    setQuestions(qs);
    setCurrent(0);
    setScore(0);
    setSelected(null);
    setDone(false);
  };

  const answer = (idx: number) => {
    setSelected(idx);
    const correct = idx === questions[current].correct;
    if (correct) setScore(s => s + 1);
    setTimeout(() => {
      setSelected(null);
      if (current < questions.length - 1) {
        setCurrent(c => c + 1);
      } else {
        const finalScore = score + (correct ? 1 : 0);
        setDone(true);
        addGameScore({ gameId: 'trivia', score: Math.round((finalScore / questions.length) * 100), maxScore: 100, timestamp: new Date().toISOString() });
      }
    }, 1500);
  };

  const reset = () => {
    setSelectedTopic(null);
    setQuestions([]);
    setDone(false);
  };

  // Topic selection screen
  if (!selectedTopic) {
    const categories = [
      { key: 'threats', label: '🔴 Threats', topics: allTopics.filter(t => t.category === 'threats') },
      { key: 'defense', label: '🟢 Defense', topics: allTopics.filter(t => t.category === 'defense') },
      { key: 'techniques', label: '🟡 Techniques', topics: allTopics.filter(t => t.category === 'techniques') },
      { key: 'fundamentals', label: '🔵 Fundamentals', topics: allTopics.filter(t => t.category === 'fundamentals') },
    ];

    return (
      <div>
        <p className="text-sm text-muted-foreground mb-4">Welcome to the topic based quiz! Select a topic to test your knowledge with 10 random questions.</p>
        <div className="space-y-4">
          {categories.map(cat => (
            <div key={cat.key}>
              <h4 className="font-display text-xs font-bold text-primary mb-2 tracking-wider">{cat.label}</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {cat.topics.map(topic => (
                  <button
                    key={topic.id}
                    onClick={() => startQuiz(topic.id)}
                    className="flex items-center gap-3 p-3 rounded-lg border border-border bg-muted/20 hover:border-primary/50 hover:bg-primary/5 transition-all text-left"
                  >
                    <span className="text-xl">{topic.icon}</span>
                    <div>
                      <p className="text-sm font-display font-bold text-foreground">{topic.title}</p>
                      <p className="text-[10px] text-muted-foreground">{topic.description.slice(0, 60)}...</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Done screen
  if (done) {
    const topicInfo = allTopics.find(t => t.id === selectedTopic);
    return (
      <div className="text-center py-8">
        <h3 className="font-display text-2xl font-bold text-foreground mb-2">Quiz Complete!</h3>
        <p className="text-sm text-muted-foreground mb-1">{topicInfo?.icon} {topicInfo?.title}</p>
        <p className="text-4xl font-display font-black text-primary mb-2">{score}/{questions.length}</p>
        <p className="text-muted-foreground mb-4">correct answers</p>
        <div className="flex gap-3 justify-center">
          <button onClick={() => startQuiz(selectedTopic)} className="inline-flex items-center gap-2 px-6 py-2 rounded bg-primary text-primary-foreground font-display text-xs font-bold tracking-wider">
            <RefreshCw className="h-3 w-3" /> TRY AGAIN
          </button>
          <button onClick={reset} className="inline-flex items-center gap-2 px-6 py-2 rounded border border-border text-muted-foreground hover:text-foreground font-display text-xs font-bold tracking-wider">
            <ArrowLeft className="h-3 w-3" /> OTHER TOPICS
          </button>
        </div>
      </div>
    );
  }

  // Quiz screen
  if (questions.length === 0) return <p className="text-muted-foreground text-center">No questions available for this topic.</p>;

  const q = questions[current];
  const topicInfo = allTopics.find(t => t.id === selectedTopic);

  return (
    <div>
      <button onClick={reset} className="text-xs text-muted-foreground hover:text-primary mb-3 inline-flex items-center gap-1 font-mono">
        ← Back to topics
      </button>
      <div className="flex justify-between items-center mb-4">
        <span className="text-xs text-muted-foreground font-mono">{topicInfo?.icon} {topicInfo?.title} — Q {current + 1}/{questions.length}</span>
        <span className="text-xs text-primary font-mono">Score: {score}</span>
      </div>
      <div className="bg-muted/30 rounded-lg border border-border p-4 mb-4">
        <p className="text-sm text-foreground">{q.question}</p>
      </div>
      <div className="space-y-2">
        {q.options.map((opt, i) => (
          <button
            key={i}
            disabled={selected !== null}
            onClick={() => answer(i)}
            className={`w-full text-left text-sm px-4 py-3 rounded-lg border transition-all ${
              selected !== null
                ? i === q.correct ? 'border-secondary bg-secondary/10 text-secondary'
                : selected === i ? 'border-destructive bg-destructive/10 text-destructive'
                : 'border-border text-muted-foreground'
                : 'border-border text-muted-foreground hover:border-primary hover:text-foreground'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ========== GAMES PAGE ========== */
const games = [
  { id: 'phishing', title: 'Phishing Detector', icon: Mail, desc: 'Identify phishing emails — new set each game!', color: 'text-destructive', component: PhishingGame },
  { id: 'password', title: 'Password Builder', icon: Key, desc: 'Create the strongest password possible', color: 'text-primary', component: PasswordGame },
  { id: 'social', title: 'Social Engineering', icon: Brain, desc: 'Navigate randomized social engineering scenarios', color: 'text-neon-purple', component: SocialEngineeringGame },
  { id: 'trivia', title: 'Cyber Trivia', icon: Zap, desc: 'Welcome to the topic based quiz', color: 'text-neon-orange', component: CyberTriviaGame },
  { id: 'network', title: 'Network Defense', icon: Shield, desc: 'Defend against incoming attacks in real-time!', color: 'text-secondary', component: NetworkDefenseGame },
];

export default function GamesPage() {
  const [activeGame, setActiveGame] = useState<string | null>(null);

  return (
    <div className="min-h-screen pt-20 pb-16 px-4">
      <div className="container mx-auto max-w-4xl">
        <div className="flex items-center gap-3 mb-2">
          <Gamepad2 className="h-8 w-8 text-primary" />
          <h1 className="font-display text-3xl font-bold text-foreground">CYBER <span className="text-primary">GAMES</span></h1>
        </div>
        <p className="text-muted-foreground mb-8">Test your cybersecurity skills — questions are randomized and fetched from APIs.</p>

        {!activeGame ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {games.map(g => (
              <button
                key={g.id}
                onClick={() => setActiveGame(g.id)}
                className="glass-panel p-6 text-left hover:border-primary/50 transition-all group"
              >
                <g.icon className={`h-10 w-10 ${g.color} mb-4 group-hover:scale-110 transition-transform`} />
                <h3 className="font-display text-base font-bold text-foreground mb-1">{g.title}</h3>
                <p className="text-xs text-muted-foreground">{g.desc}</p>
              </button>
            ))}
          </div>
        ) : (
          <div>
            <button onClick={() => setActiveGame(null)} className="text-xs text-muted-foreground hover:text-primary mb-4 inline-flex items-center gap-1 font-mono">
              ← Back to games
            </button>
            <div className="glass-panel p-6">
              <h2 className="font-display text-xl font-bold text-foreground mb-4">
                {games.find(g => g.id === activeGame)?.title}
              </h2>
              {games.find(g => g.id === activeGame)?.component && (() => {
                const GameComponent = games.find(g => g.id === activeGame)!.component;
                return <GameComponent />;
              })()}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
