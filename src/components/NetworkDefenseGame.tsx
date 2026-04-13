import { useState, useEffect, useCallback } from 'react';
import { Shield, Zap, Wifi, AlertTriangle, CheckCircle, XCircle, RefreshCw, Loader2 } from 'lucide-react';
import { useProgress } from '@/contexts/ProgressContext';

interface Attack {
  id: number;
  type: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  correctDefense: string;
  defenses: { id: string; label: string; description: string }[];
}

const attackPool: Attack[] = [
  {
    id: 1, type: 'DDoS', description: 'Massive traffic spike detected — 50,000 requests/sec from distributed IPs.',
    severity: 'critical', correctDefense: 'rate-limit',
    defenses: [
      { id: 'rate-limit', label: 'Rate Limiting', description: 'Throttle requests per IP to manageable levels' },
      { id: 'firewall', label: 'Block All Traffic', description: 'Shut down all incoming connections' },
      { id: 'ignore', label: 'Monitor Only', description: 'Wait and observe the attack pattern' },
    ],
  },
  {
    id: 2, type: 'SQL Injection', description: 'Suspicious query detected: SELECT * FROM users WHERE id=1 OR 1=1',
    severity: 'high', correctDefense: 'waf',
    defenses: [
      { id: 'waf', label: 'Enable WAF Rules', description: 'Deploy Web Application Firewall with SQL injection rules' },
      { id: 'restart', label: 'Restart Server', description: 'Restart the web server process' },
      { id: 'ssl', label: 'Upgrade SSL', description: 'Enable stronger SSL encryption' },
    ],
  },
  {
    id: 3, type: 'Brute Force', description: '10,000 failed login attempts detected from a single IP range in 5 minutes.',
    severity: 'high', correctDefense: 'lockout',
    defenses: [
      { id: 'lockout', label: 'Account Lockout + IP Ban', description: 'Lock accounts after failed attempts, ban IP range' },
      { id: 'captcha', label: 'Add CAPTCHA Only', description: 'Add CAPTCHA to login form' },
      { id: 'nothing', label: 'Log & Alert', description: 'Just log the attempts and send alerts' },
    ],
  },
  {
    id: 4, type: 'Ransomware', description: 'Endpoint reports files being encrypted with .locked extension. Ransom note detected.',
    severity: 'critical', correctDefense: 'isolate',
    defenses: [
      { id: 'isolate', label: 'Isolate & Restore', description: 'Quarantine infected systems and restore from backup' },
      { id: 'pay', label: 'Pay Ransom', description: 'Pay the ransom to get decryption keys' },
      { id: 'scan', label: 'Run Antivirus', description: 'Run a full antivirus scan on the network' },
    ],
  },
  {
    id: 5, type: 'Man-in-the-Middle', description: 'SSL certificate mismatch detected. DNS responses don\'t match expected records.',
    severity: 'high', correctDefense: 'cert-pin',
    defenses: [
      { id: 'cert-pin', label: 'Certificate Pinning + DNS Flush', description: 'Pin certificates and flush DNS cache across network' },
      { id: 'vpn', label: 'Enable VPN', description: 'Route all traffic through a VPN tunnel' },
      { id: 'reboot', label: 'Reboot Router', description: 'Power cycle the network router' },
    ],
  },
  {
    id: 6, type: 'Zero-Day Exploit', description: 'Unknown vulnerability exploited in web server. Anomalous process spawned.',
    severity: 'critical', correctDefense: 'patch',
    defenses: [
      { id: 'patch', label: 'Isolate + Virtual Patch', description: 'Isolate system and apply WAF virtual patching rules' },
      { id: 'update', label: 'Update Software', description: 'Run standard software updates' },
      { id: 'monitor', label: 'Enhanced Monitoring', description: 'Increase logging verbosity and watch' },
    ],
  },
  {
    id: 7, type: 'Data Exfiltration', description: 'Large outbound data transfer detected to unknown external IP at 3 AM.',
    severity: 'critical', correctDefense: 'block-egress',
    defenses: [
      { id: 'block-egress', label: 'Block Egress + Investigate', description: 'Block outbound traffic to suspicious IP and investigate source' },
      { id: 'encrypt', label: 'Encrypt Database', description: 'Enable encryption at rest for databases' },
      { id: 'log', label: 'Check Logs Tomorrow', description: 'Review logs during business hours' },
    ],
  },
  {
    id: 8, type: 'Phishing Campaign', description: 'Multiple employees reported receiving identical emails with malicious attachments.',
    severity: 'medium', correctDefense: 'quarantine',
    defenses: [
      { id: 'quarantine', label: 'Quarantine + Alert All', description: 'Quarantine emails, alert staff, block sender domain' },
      { id: 'delete', label: 'Delete Emails', description: 'Delete the reported emails only' },
      { id: 'train', label: 'Schedule Training', description: 'Plan a phishing awareness session next month' },
    ],
  },
];

function shufflePick<T>(arr: T[], count: number): T[] {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

export default function NetworkDefenseGame() {
  const [attacks, setAttacks] = useState<Attack[]>([]);
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [timer, setTimer] = useState(30);
  const { addGameScore, earnBadge } = useProgress();

  const init = useCallback(() => {
    setAttacks(shufflePick(attackPool, 5));
    setCurrent(0);
    setScore(0);
    setSelected(null);
    setDone(false);
    setTimer(30);
  }, []);

  useEffect(() => { init(); }, [init]);

  // Countdown timer
  useEffect(() => {
    if (done || selected !== null || attacks.length === 0) return;
    if (timer <= 0) {
      // Time's up for this attack — count as wrong
      handleDefense('__timeout__');
      return;
    }
    const id = setInterval(() => setTimer(t => t - 1), 1000);
    return () => clearInterval(id);
  }, [timer, done, selected, attacks.length]);

  const handleDefense = (defenseId: string) => {
    if (selected !== null) return;
    setSelected(defenseId);
    const attack = attacks[current];
    const correct = defenseId === attack.correctDefense;
    const timeBonus = correct ? Math.floor(timer / 3) : 0;
    if (correct) setScore(s => s + 20 + timeBonus);

    setTimeout(() => {
      if (current < attacks.length - 1) {
        setCurrent(c => c + 1);
        setSelected(null);
        setTimer(30);
      } else {
        const finalScore = score + (correct ? 20 + timeBonus : 0);
        setDone(true);
        addGameScore({ gameId: 'network', score: finalScore, maxScore: 100, timestamp: new Date().toISOString() });
        if (finalScore >= 80) earnBadge('firewall-defender');
      }
    }, 2000);
  };

  if (attacks.length === 0) return <Loader2 className="h-6 w-6 text-primary animate-spin mx-auto" />;

  if (done) {
    return (
      <div className="text-center py-8">
        <Shield className="h-12 w-12 text-primary mx-auto mb-4" />
        <h3 className="font-display text-2xl font-bold text-foreground mb-2">Defense Complete!</h3>
        <p className="text-4xl font-display font-black text-primary mb-2">{score}</p>
        <p className="text-muted-foreground mb-4">defense score (includes time bonus)</p>
        <button onClick={init} className="inline-flex items-center gap-2 px-6 py-2 rounded bg-primary text-primary-foreground font-display text-xs font-bold tracking-wider">
          <RefreshCw className="h-3 w-3" /> DEFEND AGAIN
        </button>
      </div>
    );
  }

  const attack = attacks[current];
  const severityColor = {
    low: 'text-secondary border-secondary bg-secondary/10',
    medium: 'text-neon-orange border-neon-orange bg-neon-orange/10',
    high: 'text-destructive border-destructive bg-destructive/10',
    critical: 'text-destructive border-destructive bg-destructive/20',
  }[attack.severity];

  return (
    <div>
      {/* Status bar */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs text-muted-foreground font-mono">Wave {current + 1}/{attacks.length}</span>
        <span className="text-xs text-primary font-mono">Score: {score}</span>
        <div className={`text-xs font-mono font-bold px-2 py-1 rounded ${timer <= 10 ? 'text-destructive animate-pulse' : 'text-secondary'}`}>
          ⏱ {timer}s
        </div>
      </div>

      {/* Timer bar */}
      <div className="h-1 bg-muted rounded-full overflow-hidden mb-4">
        <div
          className={`h-full transition-all duration-1000 ${timer <= 10 ? 'bg-destructive' : 'bg-primary'}`}
          style={{ width: `${(timer / 30) * 100}%` }}
        />
      </div>

      {/* Attack card */}
      <div className="bg-muted/30 rounded-lg border border-border p-4 mb-4">
        <div className="flex items-center gap-2 mb-2">
          <AlertTriangle className="h-4 w-4 text-destructive" />
          <span className="font-display text-sm font-bold text-foreground">{attack.type}</span>
          <span className={`text-xs px-2 py-0.5 rounded border ${severityColor} font-mono uppercase`}>
            {attack.severity}
          </span>
        </div>
        <p className="text-sm text-muted-foreground">{attack.description}</p>
      </div>

      {/* Defense options */}
      <div className="space-y-2">
        {attack.defenses.map(def => {
          const isCorrect = def.id === attack.correctDefense;
          const isSelected = selected === def.id;
          const showResult = selected !== null;

          return (
            <button
              key={def.id}
              disabled={selected !== null}
              onClick={() => handleDefense(def.id)}
              className={`w-full text-left px-4 py-3 rounded-lg border transition-all ${
                showResult
                  ? isCorrect
                    ? 'border-secondary bg-secondary/10 text-secondary'
                    : isSelected
                      ? 'border-destructive bg-destructive/10 text-destructive'
                      : 'border-border text-muted-foreground opacity-50'
                  : 'border-border text-foreground hover:border-primary hover:bg-primary/5'
              }`}
            >
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 shrink-0" />
                <span className="text-sm font-display font-bold">{def.label}</span>
                {showResult && isCorrect && <CheckCircle className="h-4 w-4 ml-auto text-secondary" />}
                {showResult && isSelected && !isCorrect && <XCircle className="h-4 w-4 ml-auto text-destructive" />}
              </div>
              <p className="text-xs text-muted-foreground mt-1 ml-6">{def.description}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
