export const profile = {
  name: 'Goru Sanjay',
  github: 'https://github.com/GS-Professional',
  summary: 'I’m interested in software engineering, artificial intelligence, and the intersection of mathematics and computing. I build projects to explore how ideas become useful, reliable software.',
  education: [
    { degree: 'M.Tech', field: 'Computational and Data Science', institution: 'NIT Karnataka, Surathkal', cgpa: '8.95', period: '2026 – 2028 (expected)' },
    { degree: 'B.Tech', field: 'Electronics and Communication Engineering', institution: 'IIT (ISM) Dhanbad', cgpa: '7.00', period: '2021 – 2025' },
  ],
};
export type Artwork = 'review' | 'memory' | 'board' | 'quiz';
export type Project = { title: string; category: string; description: string; stack: string[]; repo: string; artwork: Artwork; highlights: string[] };
export const projects: Project[] = [
  { title: 'AI Code Reviewer', category: 'Applied AI · Developer tools', description: 'Repository-aware review with evidence-grounded findings, specialist agents, and explicit human approval before publishing comments.', stack: ['Python', 'Git', 'LLMs'], repo: 'AI-CodeReviewer', artwork: 'review', highlights: ['Revision-aware context retrieval', 'Exact source citation verification', 'Evaluation and offline replay'] },
  { title: 'AI Personal Assistant', category: 'Agentic AI · Local-first', description: 'A portable, file-based memory system that preserves project decisions, evidence, and next actions across assistant sessions.', stack: ['Python', 'Markdown', 'Git'], repo: 'AI-PersonalAssistant', artwork: 'memory', highlights: ['Evidence-linked memory', 'Reviewable updates', 'Offline-first design'] },
  { title: 'BoardRoom', category: 'Full-stack · Real-time', description: 'A multi-user collaborative whiteboard with synchronized drawing, live presence, persistent boards, and independent undo and redo.', stack: ['React', 'Canvas', 'Socket.IO'], repo: 'BoardRoom', artwork: 'board', highlights: ['Real-time stroke synchronization', 'Per-user undo and redo', 'Room persistence'] },
  { title: 'QuizCraft AI', category: 'Full-stack · Applied AI', description: 'An AI-assisted quiz creation and live assessment platform with educator review, multiplayer sessions, and leaderboards.', stack: ['TypeScript', 'React', 'Node.js'], repo: 'AIQuizCraft', artwork: 'quiz', highlights: ['AI question generation', 'Educator review workflow', 'Real-time participant sessions'] },
];
export const focus = [
  { title: 'Software engineering', detail: 'Algorithms, system design, real-time applications, and maintainable software.' },
  { title: 'Applied AI', detail: 'Machine learning, LLM-based systems, evaluation, and agentic workflows.' },
  { title: 'Computational foundations', detail: 'Mathematics, data science, and the principles behind reliable models.' },
];

export const achievements = [
  ['Competitive programming', 'I solved over 500 problems across coding platforms and reached ratings of 1,452 (Specialist) on Codeforces and 1,640 on LeetCode.'],
  ['LeetCode Biweekly Contest 133', 'I placed 286th among 37,915 participants.'],
  ['Mathematics olympiads', 'I qualified for the Indian Olympiad Qualifier in Mathematics (IOQM) in 2017–18 and 2018–19 and the Regional Mathematical Olympiad (RMO) in 2018–19.'],
  ['AMTI Mathematics Competition', 'I ranked in the top 1% nationally in 2016–17.'],
];
export const contacts = [
  { label: 'Email', value: '', prefix: 'mailto:' },
  { label: 'Mobile', value: '', prefix: 'tel:' },
  { label: 'LinkedIn', value: '', prefix: '' },
];
