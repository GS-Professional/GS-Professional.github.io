export const profile = {
  name: 'Goru Sanjay',
  github: 'https://github.com/GS-Professional',
  summary: 'I’m an M.Tech student at NITK Surathkal with a B.Tech from IIT (ISM) Dhanbad. I build software for students and developers, from campus discussion tools to automated code review.',
  education: [
    { degree: 'M.Tech', field: 'Computational and Data Science', institution: 'NIT Karnataka, Surathkal', courses: ['Data Structures and Algorithms', 'Scalable Systems', 'Machine Learning', 'Probability, Statistics and Stochastic Processes', 'Linear Algebra'], cgpa: '8.95', period: '2026 – 2028 (expected)' },
    { degree: 'B.Tech', field: 'Electronics and Communication Engineering', institution: 'IIT (ISM) Dhanbad', courses: ['Computer Programming in C++ with Lab', 'Data Structures and Algorithms in C++', 'Probability and Statistics', 'Linear Algebra', 'Object-Oriented Programming in C++', 'Soft Computing', 'Computer Networks', 'Graph Algorithms'], cgpa: '7.00', period: '2021 – 2025' },
  ],
};
export type Artwork = 'review' | 'memory' | 'board' | 'campus';
export type Project = { title: string; category: string; description: string; stack: string[]; repo: string; artwork: Artwork; highlights: string[] };
export const projects: Project[] = [
  { title: 'CampusHive', category: 'Full-stack · Education', description: 'A campus knowledge base where students can find answers from earlier batches, discuss a specific PDF page and share course notes.', stack: ['TypeScript', 'React', 'Hono', 'PostgreSQL'], repo: 'CampusHive', artwork: 'campus', highlights: ['Course discussions organized by syllabus topic', 'PostgreSQL row-level security for campus and private conversations', 'Shared workspaces and revision tools in a local preview'] },
  { title: 'AI Code Reviewer', category: 'Applied AI · Developer tools', description: 'Repository-aware review with evidence-grounded findings, specialist agents, and explicit human approval before publishing comments.', stack: ['Python', 'Git', 'LLMs'], repo: 'AI-CodeReviewer', artwork: 'review', highlights: ['Revision-aware context retrieval', 'Exact source citation verification', 'Evaluation and offline replay'] },
  { title: 'AI Personal Assistant', category: 'Agentic AI · Local-first', description: 'A portable, file-based memory system that preserves project decisions, evidence, and next actions across assistant sessions.', stack: ['Python', 'Markdown', 'Git'], repo: 'AI-PersonalAssistant', artwork: 'memory', highlights: ['Evidence-linked memory', 'Reviewable updates', 'Offline-first design'] },
  { title: 'BoardRoom', category: 'Full-stack · Real-time', description: 'A multi-user collaborative whiteboard with synchronized drawing, live presence, persistent boards, and independent undo and redo.', stack: ['React', 'Canvas', 'Socket.IO'], repo: 'BoardRoom', artwork: 'board', highlights: ['Real-time stroke synchronization', 'Per-user undo and redo', 'Room persistence'] },
];
export const skills = [
  ['Languages', 'C, C++, Python, JavaScript, TypeScript'],
  ['Web development', 'HTML, CSS, React, Node.js, Express, Hono'],
  ['Data and tools', 'PostgreSQL, MongoDB, Redis, Git'],
  ['Computer science', 'Object-oriented programming, operating systems, database management systems, computer networks and API design'],
  ['Problem solving', 'Data structures, algorithms and number theory'],
];
export const achievements = [
  { group: 'Competitive programming', cards: [
    { title: 'Codeforces', mark: '1,341', accent: 'cyan', text: 'I reached a rating of 1,341 on Codeforces, competing in timed algorithm contests.' },
    { title: 'LeetCode', mark: '1,610', accent: 'gold', text: 'I earned a LeetCode contest rating of 1,610 through competitive problem solving.' },
  ]},
  { group: 'Competitive exams', cards: [
    { title: 'JEE Advanced', mark: '5,632', accent: 'purple', text: 'I earned a General category rank of 5,632 in JEE Advanced 2021.' },
    { title: 'JEE Main', mark: '1,628', accent: 'blue', text: 'I secured an OBC category rank of 1,628 in JEE Main 2021.' },
  ]},
  { group: 'Math olympiads', cards: [
    { title: 'IOQM', mark: '2 years', accent: 'mint', text: 'I cleared the first stage of India’s mathematics olympiad programme in both 2017–18 and 2018–19.' },
    { title: 'RMO', mark: '2018–19', accent: 'rose', text: 'I earned a place in the Regional Mathematical Olympiad, the proof-based second stage of India’s mathematics olympiad programme.' },
    { title: 'AMTI · NMTC', mark: 'Top 1%', accent: 'coral', text: 'I cleared both rounds of AMTI’s National Mathematics Talent Contests and finished in the top 1% nationwide in 2016–17.' },
  ]},
];
export const contacts = [
  { label: 'Email', value: '', prefix: 'mailto:' },
  { label: 'Mobile', value: '', prefix: 'tel:' },
  { label: 'LinkedIn', value: '', prefix: '' },
];
