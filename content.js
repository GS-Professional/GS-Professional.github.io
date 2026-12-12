// Fictional examples for the demo. Each entry also feeds the printable résumé.
const portfolio = {
  projects: [
    {
      name: 'Trace', category: 'Developer tools', year: '2026',
      summary: 'A code review assistant that links each suggestion to the change that prompted it.',
      tools: ['Python', 'FastAPI', 'TypeScript'],
      problem: 'Long pull requests bury small, high-impact changes. Generic AI comments added another wall of text for reviewers to read.',
      approach: 'I grouped changes by symbol, pulled in the relevant tests, and asked the model to cite a line for every finding. A separate check rejects citations outside the diff.',
      lesson: 'The most useful control was a dismissal reason. It helped me separate incorrect suggestions from correct ones that simply weren’t worth interrupting a reviewer for.'
    },
    {
      name: 'Resonance', category: 'Applied AI', year: '2025',
      summary: 'Semantic search for recorded lectures, with a jump straight to the relevant moment.',
      tools: ['PyTorch', 'PostgreSQL', 'React'],
      problem: 'Searching for “overfitting” misses the lecture where a professor explains the same idea as a gap between training and validation performance.',
      approach: 'I indexed timestamped transcript chunks with both keywords and embeddings. The player starts a sentence before each match so students hear the context.',
      lesson: 'Testing with exact equations and course codes exposed gaps in semantic search. Keeping the keyword index made those queries useful again.'
    },
    {
      name: 'Orbit', category: 'Data visualization', year: '2025',
      summary: 'An interactive map of the dependencies behind a software release.',
      tools: ['TypeScript', 'Canvas', 'Node.js'],
      problem: 'A list of packages couldn’t tell us which applications would be affected by a shared library update.',
      approach: 'I built a directed graph from workspace manifests and a reverse lookup for downstream consumers. Selecting a node isolates the affected paths.',
      lesson: 'Showing every connection made the graph unreadable. Starting with immediate neighbors and letting people expand one step at a time worked better.'
    }
  ],
  journey: [
    {
      dates: '2025 – Present', role: 'Software Engineer', place: 'Forma Labs',
      detail: 'I build code review tools for engineering teams. My work spans the Python service that analyzes changes and the TypeScript interface where developers review suggestions.'
    },
    {
      dates: '2024 – 2025', role: 'Machine Learning Intern', place: 'Signal Studio',
      detail: 'I evaluated search quality on lecture transcripts and built a comparison view for inspecting how different retrieval methods ranked the same query.'
    },
    {
      dates: '2021 – 2025', role: 'B.Tech in Computer Science', place: 'Northfield Institute of Technology',
      detail: 'I studied algorithms, probability, and distributed systems. My final project explored ways to visualize the dependencies in a large codebase.'
    }
  ],
  skills: {
    'Languages': ['Python', 'C++', 'TypeScript', 'SQL'],
    'AI & data': ['PyTorch', 'scikit-learn', 'PostgreSQL'],
    'Engineering': ['React', 'FastAPI', 'Node.js', 'Docker', 'Git']
  }
};
