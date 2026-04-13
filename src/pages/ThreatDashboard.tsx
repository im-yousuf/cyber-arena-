import { useEffect, useState, useCallback } from 'react';
import { Globe, TrendingUp, AlertTriangle, Shield, Loader2, RefreshCw, Activity, Zap, Bug, Lock, Wifi, Eye } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { fetchNVDData, type ThreatStats } from '@/lib/api/threatApi';

/* ========== THREAT TYPE EXPLAINERS ========== */
const threatTypes = [
  { icon: Bug, name: 'Malware', color: 'text-destructive', desc: 'Bad software that damages your computer — like viruses, worms, or spyware. It can steal your data, slow your device, or lock your files.' },
  { icon: Lock, name: 'Ransomware', color: 'text-neon-orange', desc: 'A type of malware that locks your files and demands money to unlock them. Think of it as a digital kidnapping of your data.' },
  { icon: Zap, name: 'Phishing', color: 'text-primary', desc: 'Fake emails or websites pretending to be real (like your bank) to trick you into giving away passwords or credit card numbers.' },
  { icon: Wifi, name: 'Network Attack', color: 'text-neon-purple', desc: 'Attacks that target your internet connection — like flooding a website with traffic to crash it (DDoS) or spying on public WiFi.' },
  { icon: Eye, name: 'Data Breach', color: 'text-secondary', desc: 'When hackers break into a company\'s systems and steal personal information like emails, passwords, or credit card numbers.' },
  { icon: Activity, name: 'Zero-Day', color: 'text-destructive', desc: 'A security hole that nobody knew about until hackers found it first. It\'s dangerous because there\'s no fix available yet.' },
];

/* ========== SIMULATED LIVE ATTACKS ========== */
interface LiveAttack {
  id: number;
  type: string;
  from: string;
  to: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  timestamp: Date;
}

const countries = ['United States', 'China', 'Russia', 'Germany', 'Brazil', 'India', 'United Kingdom', 'France', 'Japan', 'South Korea', 'Australia', 'Canada', 'Nigeria', 'Iran', 'North Korea', 'Ukraine', 'Netherlands', 'Singapore', 'Israel', 'Turkey'];
const attackTypes = ['DDoS Attack', 'Phishing Campaign', 'Malware Detected', 'Brute Force Login', 'SQL Injection Attempt', 'Ransomware Alert', 'Port Scan Detected', 'Data Exfiltration', 'Suspicious Login', 'XSS Attempt'];
const simpleDescriptions: Record<string, string> = {
  'DDoS Attack': 'Someone is flooding a website with fake traffic to crash it',
  'Phishing Campaign': 'Fake emails are being sent to trick people into giving away passwords',
  'Malware Detected': 'Harmful software was found trying to infect computers',
  'Brute Force Login': 'Someone is trying thousands of passwords to break into an account',
  'SQL Injection Attempt': 'A hacker is trying to break into a website\'s database',
  'Ransomware Alert': 'Malware is trying to lock files and demand money',
  'Port Scan Detected': 'Someone is scanning for open doors into a network',
  'Data Exfiltration': 'Sensitive data may be getting stolen and sent somewhere',
  'Suspicious Login': 'Someone logged in from an unusual location or device',
  'XSS Attempt': 'A hacker is trying to inject malicious code into a website',
};

const severityColors = { low: 'text-muted-foreground', medium: 'text-primary', high: 'text-neon-orange', critical: 'text-destructive' };
const severityBgColors = { low: 'bg-muted-foreground/10', medium: 'bg-primary/10', high: 'bg-neon-orange/10', critical: 'bg-destructive/10' };
const severityBorderColors = { low: 'border-muted-foreground/20', medium: 'border-primary/20', high: 'border-neon-orange/20', critical: 'border-destructive/20' };

function generateAttack(id: number): LiveAttack {
  const type = attackTypes[Math.floor(Math.random() * attackTypes.length)];
  const severities: LiveAttack['severity'][] = ['low', 'medium', 'high', 'critical'];
  const weights = [0.3, 0.35, 0.25, 0.1];
  let r = Math.random(), cumulative = 0;
  let severity: LiveAttack['severity'] = 'low';
  for (let i = 0; i < weights.length; i++) {
    cumulative += weights[i];
    if (r <= cumulative) { severity = severities[i]; break; }
  }
  return {
    id,
    type,
    from: countries[Math.floor(Math.random() * countries.length)],
    to: countries[Math.floor(Math.random() * countries.length)],
    severity,
    description: simpleDescriptions[type] || 'Suspicious activity detected',
    timestamp: new Date(),
  };
}

/* ========== FRIENDLY LABELS ========== */
const friendlyVectorName: Record<string, string> = {
  NETWORK: '🌐 Over the Internet',
  LOCAL: '💻 On the Device',
  ADJACENT_NETWORK: '📡 Nearby Network',
  PHYSICAL: '🔌 Physical Access',
  UNKNOWN: '❓ Unknown Method',
};

const friendlySeverity: Record<string, { label: string; emoji: string; desc: string }> = {
  CRITICAL: { label: 'Critical', emoji: '🔴', desc: 'Extremely dangerous — needs immediate attention' },
  HIGH: { label: 'High', emoji: '🟠', desc: 'Serious risk — should be fixed soon' },
  MEDIUM: { label: 'Medium', emoji: '🟡', desc: 'Moderate risk — plan to fix it' },
  LOW: { label: 'Low', emoji: '🟢', desc: 'Minor risk — fix when possible' },
};

/* ========== FALLBACK DATA ========== */
const fallbackStats: ThreatStats = {
  totalCVEs: 1247, criticalCount: 89, highCount: 312, mediumCount: 534, lowCount: 312,
  recentVulnerabilities: [],
  trendData: [
    { month: 'Dec 25', critical: 42, high: 120, medium: 210, low: 130 },
    { month: 'Jan 26', critical: 31, high: 105, medium: 175, low: 115 },
    { month: 'Feb 26', critical: 38, high: 115, medium: 190, low: 120 },
    { month: 'Mar 26', critical: 35, high: 110, medium: 185, low: 125 },
  ],
  attackVectorDistribution: [
    { name: 'NETWORK', value: 680, color: 'hsl(185, 100%, 50%)' },
    { name: 'LOCAL', value: 320, color: 'hsl(270, 80%, 60%)' },
    { name: 'ADJACENT_NETWORK', value: 150, color: 'hsl(30, 100%, 55%)' },
    { name: 'PHYSICAL', value: 50, color: 'hsl(220, 20%, 55%)' },
  ],
};

/* ========== LIVE FEED COMPONENT ========== */
function LiveAttackFeed() {
  const [attacks, setAttacks] = useState<LiveAttack[]>([]);
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    // Generate initial batch
    const initial = Array.from({ length: 8 }, (_, i) => generateAttack(i));
    setAttacks(initial);
    setTotalCount(8);

    const interval = setInterval(() => {
      setTotalCount(prev => {
        const newCount = prev + 1;
        const newAttack = generateAttack(newCount);
        setAttacks(prev => [newAttack, ...prev].slice(0, 15));
        return newCount;
      });
    }, 2500 + Math.random() * 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="glass-panel p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-sm font-bold text-foreground flex items-center gap-2">
          <Activity className="h-4 w-4 text-destructive animate-pulse" />
          LIVE THREAT FEED
        </h3>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-muted-foreground">{totalCount} events</span>
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-destructive"></span>
          </span>
        </div>
      </div>
      <p className="text-xs text-muted-foreground mb-4">
        ⚡ Simulated real-time cyber attacks happening around the world right now. This shows the types and frequency of attacks that happen every second globally.
      </p>
      <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
        {attacks.map((attack) => (
          <div
            key={attack.id}
            className={`p-3 rounded-lg border ${severityBgColors[attack.severity]} ${severityBorderColors[attack.severity]} animate-fade-in`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className={`text-xs font-display font-bold ${severityColors[attack.severity]}`}>
                {attack.type}
              </span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${severityColors[attack.severity]} ${severityBgColors[attack.severity]}`}>
                {attack.severity.toUpperCase()}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mb-1">{attack.description}</p>
            <div className="flex items-center gap-1 text-[10px] text-muted-foreground font-mono">
              <span>{attack.from}</span>
              <span className="text-primary">→</span>
              <span>{attack.to}</span>
              <span className="ml-auto">{attack.timestamp.toLocaleTimeString()}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ========== MAIN DASHBOARD ========== */
export default function ThreatDashboard() {
  const [data, setData] = useState<ThreatStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLive, setIsLive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchNVDData();
      setData(result);
      setIsLive(true);
    } catch {
      setData(fallbackStats);
      setIsLive(false);
      setError('Live data unavailable — showing sample data. The information below is representative of real-world threats.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const stats = data ? [
    { label: 'Total Vulnerabilities Found', value: data.totalCVEs.toLocaleString(), icon: AlertTriangle, desc: 'Security holes discovered in software recently', color: 'text-destructive' },
    { label: 'Critical (Most Dangerous)', value: data.criticalCount.toString(), icon: Shield, desc: 'Can be exploited easily and cause major damage', color: 'text-destructive' },
    { label: 'High Risk', value: data.highCount.toString(), icon: Globe, desc: 'Serious vulnerabilities that need quick fixes', color: 'text-neon-orange' },
    { label: 'Medium & Low Risk', value: (data.mediumCount + data.lowCount).toString(), icon: TrendingUp, desc: 'Less severe but still need attention over time', color: 'text-primary' },
  ] : [];

  return (
    <div className="min-h-screen pt-20 pb-16 px-4">
      <div className="container mx-auto max-w-6xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <Globe className="h-8 w-8 text-primary" />
            <h1 className="font-display text-3xl font-bold text-foreground">THREAT <span className="text-primary">INTELLIGENCE</span></h1>
          </div>
          <button onClick={loadData} disabled={loading} className="inline-flex items-center gap-2 px-3 py-1.5 rounded border border-border text-xs text-muted-foreground hover:text-primary hover:border-primary transition-all font-mono">
            <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>
        <p className="text-muted-foreground mb-2">
          See what cyber threats look like in the real world — explained in plain language.
        </p>
        <div className="flex items-center gap-2 mb-8">
          {isLive && <span className="text-xs px-2 py-0.5 rounded-full bg-secondary/20 text-secondary font-mono">● LIVE DATA</span>}
          <span className="text-xs text-muted-foreground font-mono">Source: National Vulnerability Database (NVD) — a US government database</span>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 className="h-8 w-8 text-primary animate-spin" />
            <p className="text-sm text-muted-foreground font-mono">Loading threat data...</p>
          </div>
        ) : (
          <>
            {error && (
              <div className="mb-6 px-4 py-3 rounded-lg border border-neon-orange/30 bg-neon-orange/5 text-sm text-neon-orange">
                ℹ️ {error}
              </div>
            )}

            {/* What are Cyber Threats? */}
            <div className="glass-panel p-6 mb-8">
              <h2 className="font-display text-lg font-bold text-foreground mb-2">🛡️ What Are Cyber Threats?</h2>
              <p className="text-sm text-muted-foreground mb-4">
                Cyber threats are dangers that target computers, phones, and online services. Just like you lock your house to prevent break-ins, 
                cybersecurity protects your digital life. Here are the most common types of attacks happening right now:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {threatTypes.map((t, i) => (
                  <div key={i} className="p-3 rounded-lg bg-muted/30 border border-border">
                    <div className="flex items-center gap-2 mb-1">
                      <t.icon className={`h-4 w-4 ${t.color}`} />
                      <span className="text-sm font-display font-bold text-foreground">{t.name}</span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{t.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Stats Cards */}
            <h2 className="font-display text-lg font-bold text-foreground mb-3">📊 Current Vulnerability Count</h2>
            <p className="text-sm text-muted-foreground mb-4">
              A "vulnerability" is like a broken lock on a door — it's a weakness that hackers can exploit. Here's how many were found recently:
            </p>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {stats.map((s, i) => (
                <div key={i} className="glass-panel p-4">
                  <s.icon className={`h-5 w-5 ${s.color} mb-2`} />
                  <p className="font-display text-2xl font-black text-foreground">{s.value}</p>
                  <p className="text-xs font-display font-bold text-foreground mt-1">{s.label}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{s.desc}</p>
                </div>
              ))}
            </div>

            {/* Live Feed + Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <LiveAttackFeed />

              {/* Trend Chart */}
              <div className="glass-panel p-5">
                <h3 className="font-display text-sm font-bold text-foreground mb-2">📈 VULNERABILITY TREND</h3>
                <p className="text-xs text-muted-foreground mb-4">
                  How many security holes were found each month, grouped by how dangerous they are:
                </p>
                {data && data.trendData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={280}>
                    <AreaChart data={data.trendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(230, 30%, 18%)" />
                      <XAxis dataKey="month" stroke="hsl(220, 20%, 55%)" fontSize={12} />
                      <YAxis stroke="hsl(220, 20%, 55%)" fontSize={12} />
                      <Tooltip
                        contentStyle={{ background: 'hsl(230, 40%, 8%)', border: '1px solid hsl(230, 30%, 18%)', borderRadius: '8px', color: 'hsl(180, 100%, 95%)' }}
                        formatter={(value: number, name: string) => {
                          const labels: Record<string, string> = { critical: '🔴 Critical', high: '🟠 High', medium: '🟡 Medium', low: '🟢 Low' };
                          return [value, labels[name] || name];
                        }}
                      />
                      <Area type="monotone" dataKey="critical" stackId="1" stroke="hsl(0, 80%, 55%)" fill="hsl(0, 80%, 55%)" fillOpacity={0.3} name="critical" />
                      <Area type="monotone" dataKey="high" stackId="1" stroke="hsl(30, 100%, 55%)" fill="hsl(30, 100%, 55%)" fillOpacity={0.2} name="high" />
                      <Area type="monotone" dataKey="medium" stackId="1" stroke="hsl(185, 100%, 50%)" fill="hsl(185, 100%, 50%)" fillOpacity={0.2} name="medium" />
                      <Area type="monotone" dataKey="low" stackId="1" stroke="hsl(220, 20%, 55%)" fill="hsl(220, 20%, 55%)" fillOpacity={0.1} name="low" />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-10">No trend data available</p>
                )}
              </div>
            </div>

            {/* How Attacks Happen + Severity Guide */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Attack Vector */}
              <div className="glass-panel p-5">
                <h3 className="font-display text-sm font-bold text-foreground mb-2">🎯 HOW DO ATTACKS HAPPEN?</h3>
                <p className="text-xs text-muted-foreground mb-4">
                  This shows <strong>how</strong> hackers get in — whether through the internet, your device, or physically:
                </p>
                {data && data.attackVectorDistribution.length > 0 ? (
                  <>
                    <ResponsiveContainer width="100%" height={180}>
                      <PieChart>
                        <Pie data={data.attackVectorDistribution} cx="50%" cy="50%" innerRadius={45} outerRadius={75} dataKey="value" paddingAngle={2}>
                          {data.attackVectorDistribution.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                        </Pie>
                        <Tooltip contentStyle={{ background: 'hsl(230, 40%, 8%)', border: '1px solid hsl(230, 30%, 18%)', borderRadius: '8px', color: 'hsl(180, 100%, 95%)' }} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="space-y-2 mt-2">
                      {data.attackVectorDistribution.map((a, i) => (
                        <div key={i} className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <div className="w-2.5 h-2.5 rounded-full" style={{ background: a.color }} />
                            <span className="text-muted-foreground">{friendlyVectorName[a.name] || a.name}</span>
                          </div>
                          <span className="text-foreground font-mono">{a.value}</span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-10">No data available</p>
                )}
              </div>

              {/* Severity Guide */}
              <div className="glass-panel p-5">
                <h3 className="font-display text-sm font-bold text-foreground mb-2">📋 UNDERSTANDING SEVERITY LEVELS</h3>
                <p className="text-xs text-muted-foreground mb-4">
                  When a vulnerability is found, experts rate how dangerous it is on a scale of 0-10. Here's what the levels mean:
                </p>
                <div className="space-y-3">
                  {Object.entries(friendlySeverity).map(([key, val]) => (
                    <div key={key} className="p-3 rounded-lg bg-muted/30 border border-border">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-lg">{val.emoji}</span>
                        <span className="text-sm font-display font-bold text-foreground">{val.label}</span>
                        <span className="text-[10px] text-muted-foreground font-mono ml-auto">
                          {key === 'CRITICAL' ? '9.0-10.0' : key === 'HIGH' ? '7.0-8.9' : key === 'MEDIUM' ? '4.0-6.9' : '0.1-3.9'}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">{val.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Vulnerabilities */}
            {data && data.recentVulnerabilities.length > 0 && (
              <div className="glass-panel p-5 mb-8">
                <h3 className="font-display text-sm font-bold text-foreground mb-2">🔍 RECENTLY DISCOVERED VULNERABILITIES</h3>
                <p className="text-xs text-muted-foreground mb-4">
                  These are real security problems found in software recently. Each one has a unique ID (like CVE-2026-XXXX) that security experts use to track it.
                </p>
                <div className="space-y-3">
                  {data.recentVulnerabilities.slice(0, 8).map((v, i) => {
                    const sev = friendlySeverity[v.severity] || friendlySeverity.LOW;
                    return (
                      <div key={i} className="p-3 rounded-lg bg-muted/20 border border-border">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-mono text-primary">{v.id}</span>
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm">{sev.emoji}</span>
                            <span className="text-xs font-display font-bold text-foreground">{sev.label}</span>
                            <span className="text-xs font-mono text-muted-foreground">(Score: {v.score})</span>
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">{v.description}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Tips for Staying Safe */}
            <div className="glass-panel p-6 mb-8">
              <h2 className="font-display text-lg font-bold text-foreground mb-3">🔒 How to Stay Safe Online</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { tip: 'Keep your software updated', detail: 'Updates fix security holes that hackers exploit' },
                  { tip: 'Use strong, unique passwords', detail: 'Use a password manager to create and store them' },
                  { tip: 'Turn on two-factor authentication', detail: 'Adds an extra layer of protection to your accounts' },
                  { tip: 'Don\'t click suspicious links', detail: 'Hover over links first to see where they really go' },
                  { tip: 'Use a VPN on public WiFi', detail: 'Encrypts your connection so others can\'t spy on you' },
                  { tip: 'Back up your important files', detail: 'Protects you if ransomware locks your data' },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-2 p-3 rounded-lg bg-secondary/5 border border-secondary/20">
                    <span className="text-secondary text-sm mt-0.5">✓</span>
                    <div>
                      <p className="text-sm font-medium text-foreground">{item.tip}</p>
                      <p className="text-xs text-muted-foreground">{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        <p className="text-xs text-muted-foreground/50 mt-6 text-center">
          Vulnerability data from NVD (National Vulnerability Database) — a U.S. government repository. Live feed is simulated for educational purposes.
        </p>
      </div>
    </div>
  );
}
