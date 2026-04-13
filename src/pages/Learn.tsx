import { useState, useEffect } from 'react';
import { BookOpen, CheckCircle, AlertTriangle, ChevronDown, ChevronUp, ArrowRight, Loader2, ExternalLink } from 'lucide-react';
import { useProgress } from '@/contexts/ProgressContext';
import { allTopics, fetchWikiSummary, type LearnTopic, type WikiSummary } from '@/lib/api/learnApi';

const categories = [
  { key: 'threats', label: '🔴 Threats', desc: 'Common attack types' },
  { key: 'defense', label: '🟢 Defense', desc: 'Protection strategies' },
  { key: 'techniques', label: '🟡 Techniques', desc: 'How attacks work' },
  { key: 'fundamentals', label: '🔵 Fundamentals', desc: 'Core concepts' },
];

function QuizSection({ module, onComplete }: { module: LearnTopic; onComplete: (score: number, total: number) => void }) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    setSubmitted(true);
    const score = module.quiz.reduce((acc, q, i) => acc + (answers[i] === q.correct ? 1 : 0), 0);
    onComplete(score, module.quiz.length);
  };

  return (
    <div className="mt-6 p-4 rounded-lg bg-muted/30 border border-border">
      <h4 className="font-display text-sm font-bold text-primary mb-4">📝 KNOWLEDGE CHECK</h4>
      {module.quiz.map((q, qi) => (
        <div key={qi} className="mb-4">
          <p className="text-sm text-foreground mb-2">{qi + 1}. {q.question}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {q.options.map((opt, oi) => {
              const isSelected = answers[qi] === oi;
              const isCorrect = submitted && oi === q.correct;
              const isWrong = submitted && isSelected && oi !== q.correct;
              return (
                <button
                  key={oi}
                  disabled={submitted}
                  onClick={() => setAnswers(prev => ({ ...prev, [qi]: oi }))}
                  className={`text-left text-sm px-3 py-2 rounded border transition-all ${
                    isCorrect ? 'border-secondary bg-secondary/10 text-secondary' :
                    isWrong ? 'border-destructive bg-destructive/10 text-destructive' :
                    isSelected ? 'border-primary bg-primary/10 text-primary' :
                    'border-border hover:border-muted-foreground text-muted-foreground'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      {!submitted && (
        <button
          onClick={handleSubmit}
          disabled={Object.keys(answers).length < module.quiz.length}
          className="mt-2 px-6 py-2 rounded bg-primary text-primary-foreground font-display text-xs font-bold tracking-wider disabled:opacity-30 hover:shadow-[0_0_15px_hsl(var(--neon-cyan)/0.3)] transition-all"
        >
          SUBMIT ANSWERS
        </button>
      )}
      {submitted && (
        <div className="mt-3 flex items-center gap-2 text-sm">
          <CheckCircle className="h-4 w-4 text-secondary" />
          <span className="text-secondary font-medium">
            Score: {module.quiz.reduce((a, q, i) => a + (answers[i] === q.correct ? 1 : 0), 0)}/{module.quiz.length}
          </span>
        </div>
      )}
    </div>
  );
}

function TopicCard({ topic, isCompleted, onQuizComplete }: {
  topic: LearnTopic;
  isCompleted: boolean;
  onQuizComplete: (score: number, total: number) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [wiki, setWiki] = useState<WikiSummary | null>(null);
  const [wikiLoading, setWikiLoading] = useState(false);

  useEffect(() => {
    if (isOpen && !wiki) {
      setWikiLoading(true);
      fetchWikiSummary(topic.wikiSlug).then(data => {
        setWiki(data);
        setWikiLoading(false);
      });
    }
  }, [isOpen, topic.wikiSlug, wiki]);

  return (
    <div className="glass-panel overflow-hidden">
      <button onClick={() => setIsOpen(!isOpen)} className="w-full flex items-center justify-between p-5 text-left">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{topic.icon}</span>
          <div>
            <h3 className="font-display text-base font-bold text-foreground">{topic.title}</h3>
            <p className="text-xs text-muted-foreground mt-0.5">{topic.description}</p>
            {isCompleted && (
              <span className="text-xs text-secondary flex items-center gap-1 mt-1">
                <CheckCircle className="h-3 w-3" /> Completed
              </span>
            )}
          </div>
        </div>
        {isOpen ? <ChevronUp className="h-5 w-5 text-muted-foreground shrink-0" /> : <ChevronDown className="h-5 w-5 text-muted-foreground shrink-0" />}
      </button>

      {isOpen && (
        <div className="px-5 pb-5 animate-fade-in">
          <div className="neon-line mb-4" />

          {/* Wikipedia Content */}
          {wikiLoading ? (
            <div className="flex items-center gap-2 mb-4">
              <Loader2 className="h-4 w-4 text-primary animate-spin" />
              <span className="text-xs text-muted-foreground font-mono">Loading from Wikipedia...</span>
            </div>
          ) : wiki ? (
            <div className="mb-4">
              <h4 className="font-display text-xs font-bold text-primary mb-2 tracking-wider">📖 FROM WIKIPEDIA</h4>
              <div className="flex gap-4">
                {wiki.thumbnail && (
                  <img src={wiki.thumbnail.source} alt={wiki.title} className="w-24 h-24 rounded object-cover shrink-0 border border-border" />
                )}
                <p className="text-sm text-muted-foreground leading-relaxed">{wiki.extract}</p>
              </div>
              {wiki.content_urls?.desktop?.page && (
                <a href={wiki.content_urls.desktop.page} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-2 font-mono">
                  Read full article <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          ) : null}

          <h4 className="font-display text-xs font-bold text-secondary mb-2 tracking-wider">🛡 PREVENTION & DEFENSE TIPS</h4>
          <ul className="space-y-1 mb-4">
            {topic.preventionTips.map((tip, i) => (
              <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                <ArrowRight className="h-3 w-3 text-secondary mt-1 shrink-0" />
                {tip}
              </li>
            ))}
          </ul>

          <QuizSection module={topic} onComplete={onQuizComplete} />
        </div>
      )}
    </div>
  );
}

export default function LearnPage() {
  const [activeCategory, setActiveCategory] = useState<string>('threats');
  const { completeModule, addQuizResult, earnBadge, completedModules } = useProgress();

  const handleQuizComplete = (moduleId: string, score: number, total: number) => {
    addQuizResult({ moduleId, score, total, timestamp: new Date().toISOString(), type: 'post' });
    if (score === total) {
      completeModule(moduleId);
      if (moduleId === 'phishing') earnBadge('phishing-hunter');
      if (moduleId === 'social-engineering') earnBadge('social-engineer');
    }
  };

  const filteredTopics = allTopics.filter(t => t.category === activeCategory);

  return (
    <div className="min-h-screen pt-20 pb-16 px-4">
      <div className="container mx-auto max-w-3xl">
        <div className="flex items-center gap-3 mb-2">
          <BookOpen className="h-8 w-8 text-primary" />
          <h1 className="font-display text-3xl font-bold text-foreground">LEARNING <span className="text-primary">MODULES</span></h1>
        </div>
        <p className="text-muted-foreground mb-6">
          {allTopics.length} topics covering threats, defense, techniques & fundamentals. Content enriched via Wikipedia API.
        </p>

        {/* Category tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {categories.map(cat => (
            <button
              key={cat.key}
              onClick={() => setActiveCategory(cat.key)}
              className={`px-4 py-2 rounded-lg border text-xs font-display font-bold tracking-wider transition-all ${
                activeCategory === cat.key
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border text-muted-foreground hover:border-primary/50'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <p className="text-xs text-muted-foreground mb-4 font-mono">
          {categories.find(c => c.key === activeCategory)?.desc} — {filteredTopics.length} modules
        </p>

        <div className="space-y-4">
          {filteredTopics.map(topic => (
            <TopicCard
              key={topic.id}
              topic={topic}
              isCompleted={completedModules.includes(topic.id)}
              onQuizComplete={(s, t) => handleQuizComplete(topic.id, s, t)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
