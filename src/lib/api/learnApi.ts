// Fetches cybersecurity learning content from Wikipedia API (free, CORS-friendly)

export interface LearnTopic {
  id: string;
  title: string;
  icon: string;
  category: 'threats' | 'defense' | 'techniques' | 'fundamentals';
  wikiSlug: string; // Wikipedia article slug
  description: string;
  preventionTips: string[];
  quiz: { question: string; options: string[]; correct: number }[];
}

export interface WikiSummary {
  title: string;
  extract: string;
  thumbnail?: { source: string };
  content_urls?: { desktop: { page: string } };
}

// Comprehensive cybersecurity topics
export const allTopics: LearnTopic[] = [
  // === THREATS ===
  {
    id: 'phishing', title: 'Phishing Attacks', icon: '🎣', category: 'threats',
    wikiSlug: 'Phishing',
    description: 'Social engineering attack using fake emails/websites to steal credentials.',
    preventionTips: ['Verify sender email addresses', 'Never click suspicious links', 'Enable MFA', 'Check for HTTPS', 'Report suspicious emails'],
    quiz: [
      { question: 'What is the primary goal of phishing?', options: ['Install software', 'Steal sensitive information', 'Speed up your computer', 'Send spam'], correct: 1 },
      { question: 'Which is a common phishing indicator?', options: ['Personalized greeting', 'Urgent action required', 'Company logo present', 'Correct grammar'], correct: 1 },
    ],
  },
  {
    id: 'ransomware', title: 'Ransomware', icon: '💰', category: 'threats',
    wikiSlug: 'Ransomware',
    description: 'Malware that encrypts files and demands payment for decryption.',
    preventionTips: ['Maintain offline backups', 'Keep software updated', 'Use EDR solutions', 'Segment networks', 'Never pay the ransom'],
    quiz: [
      { question: 'What does ransomware do?', options: ['Speeds up PC', 'Encrypts files and demands payment', 'Improves security', 'Deletes files permanently'], correct: 1 },
      { question: 'Best defense against ransomware?', options: ['Pay quickly', 'Regular offline backups', 'Use older software', 'Disable firewall'], correct: 1 },
    ],
  },
  {
    id: 'ddos', title: 'DDoS Attacks', icon: '🌊', category: 'threats',
    wikiSlug: 'Denial-of-service_attack',
    description: 'Flooding a server with traffic to make services unavailable.',
    preventionTips: ['Use DDoS protection (Cloudflare, AWS Shield)', 'Implement rate limiting', 'Use a CDN', 'Monitor traffic anomalies', 'Have an incident response plan'],
    quiz: [
      { question: 'What does DDoS stand for?', options: ['Direct Denial of Service', 'Distributed Denial of Service', 'Digital Data of Service', 'Dynamic Denial of Security'], correct: 1 },
      { question: 'What is a botnet?', options: ['A security tool', 'A network of compromised devices', 'A type of firewall', 'An antivirus program'], correct: 1 },
    ],
  },
  {
    id: 'malware', title: 'Malware & Viruses', icon: '🦠', category: 'threats',
    wikiSlug: 'Malware',
    description: 'Malicious software including viruses, worms, trojans, and spyware.',
    preventionTips: ['Install reputable antivirus', 'Don\'t download from unknown sources', 'Keep OS updated', 'Scan email attachments', 'Use application whitelisting'],
    quiz: [
      { question: 'What is a Trojan horse in computing?', options: ['A helpful tool', 'Malware disguised as legitimate software', 'A firewall type', 'An encryption method'], correct: 1 },
      { question: 'How do worms differ from viruses?', options: ['They\'re harmless', 'They self-replicate without user action', 'They only affect Mac', 'They improve performance'], correct: 1 },
    ],
  },
  {
    id: 'social-engineering', title: 'Social Engineering', icon: '🎭', category: 'threats',
    wikiSlug: 'Social_engineering_(security)',
    description: 'Manipulating people into divulging confidential information.',
    preventionTips: ['Verify identity of requesters', 'Be suspicious of unsolicited requests', 'Implement security training', 'Establish verification procedures', 'Never share passwords verbally'],
    quiz: [
      { question: 'Social engineering primarily exploits:', options: ['Software bugs', 'Hardware flaws', 'Human psychology', 'Network protocols'], correct: 2 },
      { question: 'Which is a social engineering technique?', options: ['SQL Injection', 'Pretexting', 'Buffer overflow', 'Port scanning'], correct: 1 },
    ],
  },
  {
    id: 'zero-day', title: 'Zero-Day Exploits', icon: '⚡', category: 'threats',
    wikiSlug: 'Zero-day_(computing)',
    description: 'Attacks exploiting unknown vulnerabilities before patches are available.',
    preventionTips: ['Keep systems patched', 'Use behavior-based detection', 'Implement defense in depth', 'Monitor threat intelligence feeds', 'Use application sandboxing'],
    quiz: [
      { question: 'What makes a zero-day dangerous?', options: ['It\'s free', 'No patch exists yet', 'It only works on day zero', 'It\'s easy to detect'], correct: 1 },
      { question: 'Best protection against zero-days?', options: ['Antivirus alone', 'Behavior-based detection + defense in depth', 'Ignoring updates', 'Using old software'], correct: 1 },
    ],
  },
  {
    id: 'mitm', title: 'Man-in-the-Middle Attacks', icon: '👤', category: 'threats',
    wikiSlug: 'Man-in-the-middle_attack',
    description: 'Intercepting communications between two parties without their knowledge.',
    preventionTips: ['Always use HTTPS', 'Avoid public WiFi for sensitive tasks', 'Use VPN on untrusted networks', 'Verify SSL certificates', 'Enable HSTS on servers'],
    quiz: [
      { question: 'What is a MITM attack?', options: ['A firewall bypass', 'Intercepting communication between two parties', 'A virus type', 'A password attack'], correct: 1 },
      { question: 'How to prevent MITM on public WiFi?', options: ['Use HTTP only', 'Use a VPN', 'Share more data', 'Disable encryption'], correct: 1 },
    ],
  },
  // === DEFENSE ===
  {
    id: 'encryption', title: 'Encryption & Cryptography', icon: '🔐', category: 'defense',
    wikiSlug: 'Encryption',
    description: 'Converting data into coded format to prevent unauthorized access.',
    preventionTips: ['Use AES-256 for data at rest', 'Use TLS 1.3 for data in transit', 'Manage encryption keys securely', 'Encrypt sensitive databases', 'Use end-to-end encryption for messaging'],
    quiz: [
      { question: 'What is symmetric encryption?', options: ['Using two different keys', 'Same key for encrypt and decrypt', 'No key needed', 'Physical locks'], correct: 1 },
      { question: 'TLS protects:', options: ['Data at rest', 'Data in transit', 'Deleted data', 'Physical hardware'], correct: 1 },
    ],
  },
  {
    id: 'firewalls', title: 'Firewalls & Network Security', icon: '🧱', category: 'defense',
    wikiSlug: 'Firewall_(computing)',
    description: 'Network security systems that monitor and control incoming/outgoing traffic.',
    preventionTips: ['Configure both inbound and outbound rules', 'Use next-gen firewalls (NGFW)', 'Implement network segmentation', 'Review firewall rules regularly', 'Enable logging and monitoring'],
    quiz: [
      { question: 'What does a firewall do?', options: ['Speeds up internet', 'Filters network traffic based on rules', 'Stores passwords', 'Compresses data'], correct: 1 },
      { question: 'What is a WAF?', options: ['Web Application Firewall', 'Wide Area Frequency', 'Wireless Access Feature', 'Windows Auto Fix'], correct: 0 },
    ],
  },
  {
    id: 'mfa', title: 'Multi-Factor Authentication', icon: '🔑', category: 'defense',
    wikiSlug: 'Multi-factor_authentication',
    description: 'Using multiple verification methods to prove identity.',
    preventionTips: ['Enable MFA on all critical accounts', 'Use authenticator apps over SMS', 'Keep backup codes secure', 'Use hardware keys for highest security', 'Never share MFA codes'],
    quiz: [
      { question: 'What are the three authentication factors?', options: ['Name, email, phone', 'Something you know, have, are', 'Username, password, CAPTCHA', 'IP, MAC, DNS'], correct: 1 },
      { question: 'Why is SMS-based 2FA less secure?', options: ['It\'s too slow', 'SMS can be intercepted via SIM swapping', 'It uses too much data', 'It\'s too expensive'], correct: 1 },
    ],
  },
  {
    id: 'vpn', title: 'VPN & Secure Communication', icon: '🛡', category: 'defense',
    wikiSlug: 'Virtual_private_network',
    description: 'Creating encrypted tunnels for secure internet communication.',
    preventionTips: ['Use reputable VPN providers', 'Enable kill switch feature', 'Avoid free VPNs that sell data', 'Use WireGuard or OpenVPN protocols', 'VPN doesn\'t make you anonymous — use with other tools'],
    quiz: [
      { question: 'What does a VPN encrypt?', options: ['Only emails', 'All internet traffic from your device', 'Only passwords', 'Nothing — it just changes IP'], correct: 1 },
      { question: 'When should you use a VPN?', options: ['Never', 'On untrusted networks like public WiFi', 'Only at home', 'Only for gaming'], correct: 1 },
    ],
  },
  {
    id: 'incident-response', title: 'Incident Response', icon: '🚨', category: 'defense',
    wikiSlug: 'Computer_security_incident_management',
    description: 'Organized approach to handling security breaches and attacks.',
    preventionTips: ['Have a documented IR plan', 'Define roles and responsibilities', 'Practice with tabletop exercises', 'Preserve evidence for forensics', 'Conduct post-incident reviews'],
    quiz: [
      { question: 'First step in incident response?', options: ['Delete everything', 'Identification and containment', 'Blame someone', 'Ignore it'], correct: 1 },
      { question: 'Why preserve evidence during an incident?', options: ['For social media', 'For forensic analysis and legal proceedings', 'To sell it', 'Not important'], correct: 1 },
    ],
  },
  // === TECHNIQUES ===
  {
    id: 'ethical-hacking', title: 'Ethical Hacking & Pentesting', icon: '🔓', category: 'techniques',
    wikiSlug: 'Penetration_test',
    description: 'Authorized testing to find and fix security vulnerabilities.',
    preventionTips: ['Get written authorization', 'Follow responsible disclosure', 'Use established frameworks (OWASP, PTES)', 'Document all findings', 'Keep certifications current (CEH, OSCP)'],
    quiz: [
      { question: 'Ethical hacking requires:', options: ['No special skills', 'Authorization from the system owner', 'Stealing data first', 'Breaking the law'], correct: 1 },
      { question: 'What is a bug bounty?', options: ['A type of malware', 'Reward for finding vulnerabilities', 'A hacking competition', 'Insurance policy'], correct: 1 },
    ],
  },
  {
    id: 'sql-injection', title: 'SQL Injection', icon: '💉', category: 'techniques',
    wikiSlug: 'SQL_injection',
    description: 'Injecting malicious SQL code through input fields to access databases.',
    preventionTips: ['Use parameterized queries', 'Validate and sanitize all input', 'Use ORM frameworks', 'Apply least privilege to DB accounts', 'Use WAF rules for SQL injection'],
    quiz: [
      { question: 'SQL injection targets:', options: ['Network cables', 'Database queries through user input', 'Hardware chips', 'Email servers'], correct: 1 },
      { question: 'Best prevention for SQL injection?', options: ['Longer passwords', 'Parameterized queries', 'Faster servers', 'More RAM'], correct: 1 },
    ],
  },
  {
    id: 'xss', title: 'Cross-Site Scripting (XSS)', icon: '📜', category: 'techniques',
    wikiSlug: 'Cross-site_scripting',
    description: 'Injecting malicious scripts into web pages viewed by other users.',
    preventionTips: ['Sanitize all user input', 'Use Content Security Policy (CSP)', 'Encode output properly', 'Use modern frameworks with auto-escaping', 'Validate on both client and server'],
    quiz: [
      { question: 'XSS attacks inject:', options: ['Images', 'Malicious scripts into web pages', 'Database records', 'Network packets'], correct: 1 },
      { question: 'CSP helps prevent XSS by:', options: ['Blocking all JavaScript', 'Restricting which scripts can execute', 'Removing HTML', 'Disabling cookies'], correct: 1 },
    ],
  },
  {
    id: 'password-attacks', title: 'Password Attacks', icon: '🔨', category: 'techniques',
    wikiSlug: 'Password_cracking',
    description: 'Methods used to discover passwords including brute force, dictionary, and credential stuffing.',
    preventionTips: ['Use strong, unique passwords', 'Enable account lockout policies', 'Use password managers', 'Implement rate limiting', 'Salt and hash stored passwords'],
    quiz: [
      { question: 'What is credential stuffing?', options: ['Creating passwords', 'Using stolen credentials across sites', 'Filling out forms', 'Password encryption'], correct: 1 },
      { question: 'Why salt passwords before hashing?', options: ['For taste', 'To prevent rainbow table attacks', 'To make them longer', 'No reason'], correct: 1 },
    ],
  },
  // === FUNDAMENTALS ===
  {
    id: 'cia-triad', title: 'CIA Triad', icon: '🏛', category: 'fundamentals',
    wikiSlug: 'Information_security',
    description: 'Core principles: Confidentiality, Integrity, and Availability.',
    preventionTips: ['Implement access controls for confidentiality', 'Use checksums/hashing for integrity', 'Build redundancy for availability', 'Regular security audits', 'Document security policies'],
    quiz: [
      { question: 'What does CIA stand for in security?', options: ['Central Intelligence Agency', 'Confidentiality, Integrity, Availability', 'Computer Internet Access', 'Cyber Information Act'], correct: 1 },
      { question: 'Integrity ensures:', options: ['Data speed', 'Data hasn\'t been tampered with', 'Data is deleted', 'Data is public'], correct: 1 },
    ],
  },
  {
    id: 'osint', title: 'OSINT (Open Source Intelligence)', icon: '🔍', category: 'fundamentals',
    wikiSlug: 'Open-source_intelligence',
    description: 'Gathering intelligence from publicly available sources for security assessment.',
    preventionTips: ['Minimize your digital footprint', 'Review privacy settings on social media', 'Google yourself regularly', 'Use data removal services', 'Be aware of metadata in files'],
    quiz: [
      { question: 'OSINT uses:', options: ['Classified data', 'Publicly available information', 'Stolen databases', 'Private networks only'], correct: 1 },
      { question: 'Why is OSINT important for defense?', options: ['It\'s illegal', 'Know what attackers can find about you', 'It costs nothing', 'It replaces firewalls'], correct: 1 },
    ],
  },
  {
    id: 'network-fundamentals', title: 'Network Security Fundamentals', icon: '🌐', category: 'fundamentals',
    wikiSlug: 'Network_security',
    description: 'Understanding TCP/IP, ports, protocols, and how to secure network infrastructure.',
    preventionTips: ['Close unnecessary ports', 'Use IDS/IPS systems', 'Implement network segmentation', 'Monitor with SIEM tools', 'Regular vulnerability scanning'],
    quiz: [
      { question: 'What is port 443 used for?', options: ['FTP', 'HTTPS', 'SSH', 'Telnet'], correct: 1 },
      { question: 'What does IDS stand for?', options: ['Internet Data Service', 'Intrusion Detection System', 'Internal DNS Server', 'Integrated Defense System'], correct: 1 },
    ],
  },
];

// Fetch Wikipedia summary for a topic
export async function fetchWikiSummary(slug: string): Promise<WikiSummary | null> {
  try {
    const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(slug)}`);
    if (!res.ok) throw new Error(`Wiki API error: ${res.status}`);
    return await res.json();
  } catch (error) {
    console.warn(`Failed to fetch Wikipedia summary for ${slug}:`, error);
    return null;
  }
}

export function getTopicsByCategory(category: string): LearnTopic[] {
  return allTopics.filter(t => t.category === category);
}
