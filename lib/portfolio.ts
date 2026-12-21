export const profile = {
  name: 'Goru Sanjay',
  github: 'https://github.com/GS-Professional',
  summary: 'I’m drawn to software engineering, agentic AI and mathematics. I’m especially curious about how AI agents make decisions, how we can check their reasoning and what it takes to build software people can rely on.',
  coursework: [
    'Data Structures and Algorithms in C and C++',
    'Graph Algorithms',
    'Computer Programming in C++',
    'Object-Oriented Programming in C++',
    'Computer Networks',
    'Scalable Systems (OpenMP, MPI, CUDA)',
    'Machine Learning',
    'Soft Computing',
    'Linear Algebra',
    'Probability, Statistics and Stochastic Processes',
  ],
  education: [
    { degree: 'M.Tech', field: 'Computational and Data Science', institution: 'NIT Karnataka, Surathkal', result: '2026 – 2028 (expected) · CGPA 8.95/10' },
    { degree: 'B.Tech', field: 'Electronics and Communication Engineering', institution: 'IIT (ISM) Dhanbad', result: '2021 – 2025 · CGPA 7.00/10' },
    { degree: 'Class 12', field: 'Telangana State Board', institution: 'Sri Chaitanya College, Madhapur, Hyderabad', result: '93.6%' },
    { degree: 'Class 10', field: 'Andhra Pradesh State Board', institution: 'Sri Chaitanya School, Vijayawada', result: '9.5/10' },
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
  ['Web development', 'HTML, CSS and Hono. Learning the MERN stack (MongoDB, Express.js, React and Node.js).'],
  ['Data and tools', 'PostgreSQL, Redis, Git'],
  ['Computer science', 'Object-oriented programming, operating systems, database management systems, computer networks and API design'],
  ['Problem solving', 'Breaking down problems, comparing time and space complexity, and testing edge cases'],
];
export const achievements = [
  { group: 'Competitive programming', cards: [
    { title: 'Codeforces', art: 'contest', accent: 'cyan', text: 'I reached a rating of **1,341** in timed algorithm contests on Codeforces.' },
    { title: 'LeetCode', art: 'editor', accent: 'gold', text: 'I earned a contest rating of **1,610** on LeetCode.' },
  ]},
  { group: 'Competitive exams', cards: [
    { title: 'JEE Advanced', art: 'paper', accent: 'purple', text: 'I earned a General category rank of **5,632** in JEE Advanced 2021.' },
    { title: 'JEE Main', art: 'test', accent: 'blue', text: 'I secured an OBC category rank of **1,628** in JEE Main 2021.' },
  ]},
  { group: 'Math olympiads', cards: [
    { title: 'IOQM', art: 'sheet', accent: 'mint', text: 'I cleared the first stage of India’s mathematics olympiad programme **two years in a row**, in 2017–18 and 2018–19.' },
    { title: 'RMO', art: 'proof', accent: 'rose', text: 'In **2018–19**, I advanced to the Regional Mathematical Olympiad, where each solution requires a written proof.' },
    { title: 'AMTI · NMTC', art: 'medal', accent: 'coral', text: 'I cleared **both rounds** of AMTI’s National Mathematics Talent Contests and finished in the **top 1%** nationwide in 2016–17.' },
  ]},
] as const;
export const contacts = [
  { label: 'Email', value: '', prefix: 'mailto:' },
  { label: 'Mobile', value: '', prefix: 'tel:' },
  { label: 'LinkedIn', value: '', prefix: '' },
];
