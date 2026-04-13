// Dynamic cybersecurity quiz questions
// Uses Open Trivia DB (free, no key) + large local cybersecurity-specific pool

export interface QuizQuestion {
  question: string;
  options: string[];
  correct: number;
}

export interface PhishingEmail {
  id: number;
  from: string;
  subject: string;
  body: string;
  isPhishing: boolean;
  clues: string[];
}

export interface SocialScenario {
  situation: string;
  options: { text: string; risk: number; feedback: string }[];
}

// Large pool of cybersecurity phishing emails
const phishingPool: PhishingEmail[] = [
  { id: 1, from: 'security@paypa1.com', subject: 'Urgent: Your account has been compromised!', body: 'Dear Customer, We detected unusual activity. Click here immediately to verify your identity or your account will be suspended in 24 hours.', isPhishing: true, clues: ['Misspelled domain (paypa1)', 'Urgency tactics', 'Generic greeting'] },
  { id: 2, from: 'hr@yourcompany.com', subject: 'Updated Holiday Schedule 2024', body: 'Hi team, please find the updated holiday schedule attached. Let me know if you have any questions. Best regards, Sarah from HR.', isPhishing: false, clues: [] },
  { id: 3, from: 'admin@g00gle-security.net', subject: 'You won a $1000 Google Gift Card!', body: 'Congratulations! You have been selected as the winner. Enter your credit card details for verification to claim your prize now!', isPhishing: true, clues: ['Fake domain with zeros', 'Too good to be true', 'Asks for credit card'] },
  { id: 4, from: 'noreply@github.com', subject: 'Your pull request was merged', body: 'The pull request #432 "Fix login bug" has been merged into main. View the changes on GitHub.', isPhishing: false, clues: [] },
  { id: 5, from: 'ceo@company-secure.xyz', subject: 'Wire Transfer Needed ASAP', body: 'I need you to wire $5000 to this account immediately. This is confidential — do not tell anyone. I am in a meeting and cannot call.', isPhishing: true, clues: ['Unusual domain', 'Urgency & secrecy', 'CEO fraud / BEC attack'] },
  { id: 6, from: 'support@amaz0n-orders.com', subject: 'Your order #38291 has been cancelled', body: 'Dear valued customer, your recent order has been cancelled due to a payment issue. Click here to update your payment method to avoid losing your items.', isPhishing: true, clues: ['Fake domain (amaz0n)', 'Creates panic', 'Requests payment info'] },
  { id: 7, from: 'updates@slack.com', subject: 'New message from #general', body: 'You have 3 unread messages in #general. Sarah posted: "Hey team, standup in 5 minutes." Click to view in Slack.', isPhishing: false, clues: [] },
  { id: 8, from: 'irs-refund@tax-gov.us', subject: 'Tax Refund of $4,280.00 Pending', body: 'The IRS has calculated your tax refund. To receive your $4,280.00 refund, please verify your identity by providing your SSN and bank details.', isPhishing: true, clues: ['Fake government domain', 'IRS never emails about refunds', 'Requests SSN'] },
  { id: 9, from: 'noreply@linkedin.com', subject: 'John Smith viewed your profile', body: 'John Smith, Senior Recruiter at Microsoft, viewed your profile. See who else has viewed your profile this week.', isPhishing: false, clues: [] },
  { id: 10, from: 'security@micros0ft-alert.com', subject: 'Your Microsoft 365 password expires today', body: 'Your password will expire in 2 hours. Click the link below to keep your current password, or you will be locked out of all Microsoft services immediately.', isPhishing: true, clues: ['Fake domain (micros0ft)', 'False urgency', 'Fear of lockout'] },
  { id: 11, from: 'delivery@fedex.com', subject: 'Your package is out for delivery', body: 'Your FedEx package #789456123 is out for delivery today. Estimated delivery: 2-4 PM. Track your package for live updates.', isPhishing: false, clues: [] },
  { id: 12, from: 'prince.nigeria@gmail.com', subject: 'URGENT BUSINESS PROPOSAL - $15M USD', body: 'I am Prince Abubakar and I need your help transferring $15 million. You will receive 30% as commission. Please send your bank details immediately.', isPhishing: true, clues: ['419 scam / advance fee fraud', 'Too good to be true', 'Gmail for royalty'] },
  { id: 13, from: 'no-reply@dropbox.com', subject: 'Sarah shared "Q4 Report.pdf" with you', body: 'Sarah Miller shared a file with you. Click to view "Q4 Financial Report.pdf" in your Dropbox.', isPhishing: false, clues: [] },
  { id: 14, from: 'helpdesk@bank-0f-america.net', subject: 'Suspicious login detected on your account', body: 'We detected a login from Moscow, Russia. If this wasn\'t you, verify your identity immediately by clicking below and entering your full account details.', isPhishing: true, clues: ['Fake domain (bank-0f-america)', 'Scare tactic', 'Requests full account details'] },
  { id: 15, from: 'info@company.com', subject: 'Fire drill scheduled for Friday', body: 'Please note that a fire drill is scheduled for this Friday at 10 AM. Please familiarize yourself with the evacuation routes. Contact Facilities with questions.', isPhishing: false, clues: [] },
  { id: 16, from: 'apple-id@secure-apple.xyz', subject: 'Your Apple ID has been locked', body: 'Your Apple ID has been locked for security reasons. You must verify your identity within 24 hours or your account will be permanently deleted. Click here now.', isPhishing: true, clues: ['Fake domain', 'Threat of permanent deletion', 'Extreme urgency'] },
  { id: 17, from: 'newsletter@medium.com', subject: 'Your daily read is here', body: 'Here are today\'s recommended articles based on your interests. "10 JavaScript Tips" by John Doe. "The Future of AI" by Jane Smith.', isPhishing: false, clues: [] },
  { id: 18, from: 'admin@netflix-billing.support', subject: 'Payment Failed - Account Will Be Suspended', body: 'We were unable to process your payment. Update your billing information within 48 hours to continue enjoying Netflix without interruption.', isPhishing: true, clues: ['Unofficial domain', 'Payment pressure', 'Generic threat'] },
  { id: 19, from: 'zoom@zoom.us', subject: 'Cloud recording available', body: 'Your cloud recording for "Team Standup" is now available. This recording will be available for 30 days. View recording.', isPhishing: false, clues: [] },
  { id: 20, from: 'crypto-alert@binance-exchange.io', subject: 'Your crypto wallet has been compromised!', body: 'URGENT: Unauthorized access detected on your wallet. Transfer your funds to this secure wallet immediately: 0x8f29... to protect your assets.', isPhishing: true, clues: ['Fake exchange domain', 'Crypto transfer scam', 'Manufactured emergency'] },
];

// Large pool of social engineering scenarios
const socialPool: SocialScenario[] = [
  {
    situation: 'A caller claims to be from IT support and asks for your password to "fix a critical issue" on your account.',
    options: [
      { text: 'Give them the password — they sound legitimate', risk: 100, feedback: 'Never share passwords over the phone! IT staff never need your password.' },
      { text: 'Ask for their employee ID and call IT directly to verify', risk: 0, feedback: 'Excellent! Always verify through official channels.' },
      { text: 'Give a fake password to test them', risk: 40, feedback: 'Creative, but risky. Better to verify through official channels.' },
    ],
  },
  {
    situation: 'You find a USB drive labeled "Salary Report Q4" in the parking lot.',
    options: [
      { text: 'Plug it into your work computer to check contents', risk: 100, feedback: 'This is a classic USB drop attack! The drive could contain malware.' },
      { text: 'Turn it in to security/IT department', risk: 0, feedback: 'Perfect response. Unknown USB drives should always go to IT.' },
      { text: 'Plug it into a personal device instead', risk: 80, feedback: 'Still dangerous — malware doesn\'t care which device it infects.' },
    ],
  },
  {
    situation: 'Someone in a delivery uniform asks you to hold the secure door open so they can bring in packages.',
    options: [
      { text: 'Hold the door — they have packages', risk: 70, feedback: 'This is tailgating! Always require proper badge access.' },
      { text: 'Ask them to use their badge or contact reception', risk: 0, feedback: 'Correct! Everyone must authenticate independently.' },
      { text: 'Ignore them and walk away', risk: 30, feedback: 'Better than letting them in, but you should direct them to reception.' },
    ],
  },
  {
    situation: 'You receive a LinkedIn message from a "recruiter" offering a dream job, but they need your SSN for a "background check" before the interview.',
    options: [
      { text: 'Send your SSN — the job sounds amazing', risk: 100, feedback: 'Never share SSN before being hired! This is identity theft.' },
      { text: 'Research the company and recruiter independently', risk: 0, feedback: 'Smart! Always verify recruiters through official company channels.' },
      { text: 'Share only partial SSN digits', risk: 70, feedback: 'Even partial SSN can be used for identity theft. Never share it pre-hire.' },
    ],
  },
  {
    situation: 'A colleague asks to borrow your badge to access a restricted area because they "forgot theirs at home."',
    options: [
      { text: 'Lend your badge — you know them well', risk: 80, feedback: 'Badge sharing violates security policy and you\'re responsible for any access made with your badge.' },
      { text: 'Offer to escort them and badge them in yourself', risk: 30, feedback: 'Better, but they should get a temporary badge from security.' },
      { text: 'Direct them to security to get a temporary badge', risk: 0, feedback: 'Correct! Temporary badges exist for exactly this reason.' },
    ],
  },
  {
    situation: 'You get an urgent text from your "CEO" asking you to buy gift cards and send photos of the codes.',
    options: [
      { text: 'Buy the gift cards immediately — it\'s the CEO!', risk: 100, feedback: 'This is a classic CEO impersonation scam. CEOs never ask for gift cards via text.' },
      { text: 'Call the CEO directly on their known phone number to verify', risk: 0, feedback: 'Perfect! Always verify unusual requests through known channels.' },
      { text: 'Reply asking for more details', risk: 60, feedback: 'Engaging with scammers gives them more chances to manipulate you.' },
    ],
  },
  {
    situation: 'A "tech support" pop-up appears on your screen saying your computer is infected and to call a number immediately.',
    options: [
      { text: 'Call the number to get help', risk: 100, feedback: 'This is a tech support scam! Real warnings never include phone numbers.' },
      { text: 'Close the browser and run your own antivirus scan', risk: 0, feedback: 'Correct! Use trusted security software, not random pop-ups.' },
      { text: 'Click the X button on the pop-up to close it', risk: 40, feedback: 'Be careful — the fake X button might download malware. Use Task Manager instead.' },
    ],
  },
  {
    situation: 'Someone calls claiming to be from your bank, saying there\'s fraud on your account. They ask you to "verify" your account by reading your card number.',
    options: [
      { text: 'Read your card number — they might be from the bank', risk: 100, feedback: 'Banks never call asking for your full card number. This is vishing.' },
      { text: 'Hang up and call the number on the back of your card', risk: 0, feedback: 'Correct! Always call your bank directly using the official number.' },
      { text: 'Ask them security questions to verify their identity', risk: 50, feedback: 'Scammers may have enough info to answer. Always call back on official numbers.' },
    ],
  },
  {
    situation: 'A stranger at a coffee shop offers to watch your laptop while you get your order.',
    options: [
      { text: 'Accept their offer — they seem nice', risk: 80, feedback: 'Never leave devices unattended with strangers. They could install malware or steal data.' },
      { text: 'Lock your laptop and take it with you', risk: 0, feedback: 'Always keep your devices with you or locked in a secure location.' },
      { text: 'Just lock the screen and leave it', risk: 40, feedback: 'A locked screen helps, but the laptop could still be stolen or tampered with.' },
    ],
  },
  {
    situation: 'You receive an email from "HR" with an attachment called "salary_adjustment_2024.exe" asking you to review your new salary.',
    options: [
      { text: 'Open the attachment — who doesn\'t want a raise?', risk: 100, feedback: '.exe files are programs, not documents! This is malware delivery.' },
      { text: 'Contact HR directly to verify before opening anything', risk: 0, feedback: 'Perfect! Always verify unexpected attachments, especially executable files.' },
      { text: 'Forward it to colleagues to check if they got it too', risk: 60, feedback: 'Don\'t spread potential malware! Report it to IT security instead.' },
    ],
  },
];

// Shuffle and pick N items from array
function shufflePick<T>(arr: T[], n: number): T[] {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, n);
}

export function getPhishingEmails(count: number = 7): PhishingEmail[] {
  // Ensure a mix of phishing and legitimate
  const phishing = phishingPool.filter(e => e.isPhishing);
  const legit = phishingPool.filter(e => !e.isPhishing);
  const phishCount = Math.ceil(count * 0.6);
  const legitCount = count - phishCount;
  const selected = [
    ...shufflePick(phishing, Math.min(phishCount, phishing.length)),
    ...shufflePick(legit, Math.min(legitCount, legit.length)),
  ].sort(() => Math.random() - 0.5);
  return selected.map((e, i) => ({ ...e, id: i + 1 }));
}

export function getSocialScenarios(count: number = 5): SocialScenario[] {
  return shufflePick(socialPool, Math.min(count, socialPool.length));
}

// Fetch questions from Open Trivia DB (Computer Science category = 18)
export async function fetchTriviaQuestions(amount: number = 10): Promise<QuizQuestion[]> {
  try {
    const res = await fetch(`https://opentdb.com/api.php?amount=${amount}&category=18&type=multiple`);
    if (!res.ok) throw new Error('Trivia API error');
    const data = await res.json();

    if (data.response_code !== 0 || !data.results?.length) throw new Error('No results');

    return data.results.map((q: any) => {
      const options = [...q.incorrect_answers, q.correct_answer]
        .map(decodeHTML)
        .sort(() => Math.random() - 0.5);
      const correct = options.indexOf(decodeHTML(q.correct_answer));
      return {
        question: decodeHTML(q.question),
        options,
        correct,
      };
    });
  } catch (error) {
    console.warn('Trivia API failed, using fallback questions:', error);
    return getFallbackQuestions(amount);
  }
}

function decodeHTML(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return doc.documentElement.textContent || html;
}

// Large fallback cybersecurity question pool
function getFallbackQuestions(amount: number): QuizQuestion[] {
  const pool: QuizQuestion[] = [
    { question: 'What does "zero-day" mean in cybersecurity?', options: ['A virus that activates at midnight', 'A vulnerability unknown to the vendor', 'A one-day security audit', 'A backup strategy'], correct: 1 },
    { question: 'What is the purpose of a firewall?', options: ['Speed up internet', 'Monitor and control network traffic', 'Store passwords', 'Encrypt emails'], correct: 1 },
    { question: 'What does VPN stand for?', options: ['Virtual Private Network', 'Very Protected Node', 'Visual Processing Network', 'Verified Public Network'], correct: 0 },
    { question: 'What is two-factor authentication (2FA)?', options: ['Using two passwords', 'Verification using two different methods', 'Logging in twice', 'Having two accounts'], correct: 1 },
    { question: 'What is SQL injection?', options: ['A database backup', 'Inserting malicious SQL into input fields', 'A programming language', 'A data type'], correct: 1 },
    { question: 'What is a man-in-the-middle attack?', options: ['A physical break-in', 'Intercepting communication between two parties', 'A denial of service', 'A brute force attack'], correct: 1 },
    { question: 'What does HTTPS ensure?', options: ['Faster loading', 'Encrypted communication with the server', 'Better SEO ranking', 'Free hosting'], correct: 1 },
    { question: 'What is a keylogger?', options: ['A type of keyboard', 'Software that records keystrokes', 'A password manager', 'An encryption tool'], correct: 1 },
    { question: 'What is the CIA triad in cybersecurity?', options: ['Central Intelligence Agency', 'Confidentiality, Integrity, Availability', 'Computer, Internet, Application', 'Code, Install, Authenticate'], correct: 1 },
    { question: 'What is social engineering?', options: ['Building social media apps', 'Manipulating people to divulge information', 'Engineering social networks', 'A type of software testing'], correct: 1 },
    { question: 'What is a honeypot in cybersecurity?', options: ['A type of virus', 'A decoy system to detect attackers', 'An encryption algorithm', 'A secure database'], correct: 1 },
    { question: 'What is ransomware?', options: ['Free antivirus software', 'Malware that encrypts files for ransom', 'A type of firewall', 'Email filtering software'], correct: 1 },
    { question: 'What is a brute force attack?', options: ['Physical attack on servers', 'Trying all possible password combinations', 'Social engineering technique', 'Network flooding'], correct: 1 },
    { question: 'What is encryption?', options: ['Deleting data permanently', 'Converting data into coded format', 'Compressing files', 'Backing up data'], correct: 1 },
    { question: 'What is a botnet?', options: ['A security tool', 'A network of compromised computers controlled remotely', 'A chat robot', 'An antivirus program'], correct: 1 },
    { question: 'What is cross-site scripting (XSS)?', options: ['Writing code for multiple sites', 'Injecting malicious scripts into web pages', 'A web design framework', 'A testing methodology'], correct: 1 },
    { question: 'What is a digital certificate used for?', options: ['Online shopping discounts', 'Verifying the identity of a website or entity', 'Speeding up downloads', 'Creating passwords'], correct: 1 },
    { question: 'What is penetration testing?', options: ['Testing network speed', 'Authorized simulated attack to find vulnerabilities', 'Physical security testing', 'Installing software updates'], correct: 1 },
    { question: 'What is the dark web?', options: ['Websites with dark themes', 'Part of internet requiring special software to access', 'Offline networks', 'Government databases'], correct: 1 },
    { question: 'What does SIEM stand for?', options: ['Simple Internet Email Management', 'Security Information and Event Management', 'Secure Internal Endpoint Monitor', 'System Integration Error Manager'], correct: 1 },
  ];
  return shufflePick(pool, Math.min(amount, pool.length));
}
