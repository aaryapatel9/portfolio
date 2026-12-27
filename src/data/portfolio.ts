/**
 * Single source of truth for every profile fact on the site.
 * The page metadata, JSON-LD schema, contact form and API routes all read from here,
 * so updating this file keeps the whole site in sync.
 */

export const inquiryTypes = [
  "Full-time opportunity",
  "Internship",
  "Freelance project",
  "Collaboration / Open source",
  "Just saying hi",
] as const;

export const portfolio = {
  personal: {
    name: "Aarya Patel",
    firstName: "AARYA",
    lastName: "PATEL",
    title: "AI/ML Engineer",
    pronouns: "he/him",
    location: "India",
    email: "patelaaryar@gmail.com",
    resumeUrl: "/resume.pdf",
    github: "https://github.com/aaryapatel9",
    instagram: "https://www.instagram.com/aarya.patel13/",
    githubHandle: "aaryapatel9",
    linkedin: "https://www.linkedin.com/in/aarya-r-patel/",
    leetcodeUsername: "24bam003",
    leetcodeUrl: "https://leetcode.com/u/24bam003/",
    summary:
      "AI/ML undergraduate skilled in Python, Machine Learning, Deep Learning, NLP, and full-stack development.",
    story:
      "Experienced in building end-to-end AI applications using Transformers, FastAPI, PostgreSQL, and ReactJS. Developed projects involving job market analytics, emotion detection, and intelligent recommendation systems with strong focus on practical deployment and data-driven solutions.",
  },

  hero: {
    availability: "Open to opportunities",
    rolePrefix: "I'm a",
    rotatingTitles: ["AI/ML Engineer", "Open Source Contributor", "Full Stack Developer"],
    scrollText: "Scroll to explore",
  },

  nav: [
    { label: "Home", href: "#home" },
    { label: "About", href: "#about" },
    { label: "Skills", href: "#skills" },
    { label: "Work", href: "#projects" },
    { label: "Open Source", href: "#open-source" },
    { label: "Education", href: "#education" },
    { label: "Activity", href: "#activity" },
    { label: "Contact", href: "#contact" },
  ],

  socials: [
    { label: "GH", name: "GitHub", href: "https://github.com/aaryapatel9", external: true },
    { label: "IN", name: "LinkedIn", href: "https://www.linkedin.com/in/aarya-r-patel/", external: true },
    { label: "LC", name: "LeetCode", href: "https://leetcode.com/u/24bam003/", external: true },
    { label: "EM", name: "Email", href: "mailto:patelaaryar@gmail.com", external: false },
  ],

  about: {
    heading: "About Me",
    ticker: [
      "Python",
      "PyTorch",
      "TensorFlow",
      "Keras",
      "Scikit-learn",
      "Hugging Face",
      "LangChain",
      "FastAPI",
      "PostgreSQL",
      "Docker",
      "AWS",
      "React",
      "Next.js",
      "TypeScript",
      "Redis",
      "Streamlit",
    ],
  },

  stats: [
    { label: "Projects Completed", value: "5+", detail: "projects delivered across AI/ML and full-stack work" },
    { label: "Hackathons", value: "4", detail: "fast-paced builds and competition entries" },
    { label: "LeetCode Problems Solved", value: "300+", detail: "consistent problem-solving and practice" },
    { label: "Years Experience", value: "2+", detail: "building and shipping real products" },
  ],

  /** Full toolkit, grouped — every item from the original portfolio is kept. */
  toolkit: [
    {
      category: "AI & ML",
      items: ["PyTorch", "TensorFlow", "Keras", "Scikit-learn", "Hugging Face", "RAG", "LLMs", "NLP", "LangChain"],
    },
    {
      category: "Infrastructure",
      items: ["Docker", "AWS", "Vercel", "Streamlit", "PostgreSQL", "Redis"],
    },
    {
      category: "Backend & Tools",
      items: ["Git", "Next.js", "TypeScript", "Node.js", "Express.js", "FastAPI", "REST APIs"],
    },
    {
      category: "Programming",
      items: ["C", "C++", "Python", "HTML", "CSS", "JavaScript"],
    },
  ],

  /** Self-rated proficiency, shown as segmented bars. */
  capabilities: [
    { label: "Machine Learning", value: 92 },
    { label: "Deep Learning & NLP", value: 88 },
    { label: "LLMs, RAG & Agents", value: 84 },
    { label: "Data & MLOps", value: 80 },
    { label: "Full-Stack Engineering", value: 86 },
  ],

  skillAreas: [
    {
      title: "AI & ML Engineering",
      description:
        "Designing, training and evaluating models that turn raw, messy data into reliable predictions.",
      tools: ["PyTorch", "TensorFlow", "Keras", "Scikit-learn", "Hugging Face", "LangChain", "RAG", "LLMs", "NLP"],
      level: 5,
    },
    {
      title: "Backend & APIs",
      description:
        "Serving models behind fast, typed APIs and wiring them into products people actually use.",
      tools: ["FastAPI", "Next.js", "TypeScript", "Node.js", "Express.js", "REST APIs"],
      level: 4,
    },
    {
      title: "Infrastructure & Data",
      description: "Taking projects from notebooks to deployed, dependable and cost-aware systems.",
      tools: ["Docker", "AWS", "Vercel", "PostgreSQL", "Redis", "Streamlit"],
      level: 4,
    },
    {
      title: "Programming & Tools",
      description: "Strong fundamentals across languages and the everyday tools that keep shipping fast.",
      tools: ["Python", "C", "C++", "JavaScript", "HTML", "CSS", "Git"],
      level: 5,
    },
  ],

  projects: [
    {
      index: "01",
      title: "EdgeSift",
      art: "edgesift",
      category: ["LLM Evaluation", "Developer Tools"],
      description: "I built EdgeSift to investigate why a prompt fails. It runs the same instructions and input through two models, then shows their responses and latency side by side. Automated checks flag failures across a dataset.",
      detail: "If a model repeats a word it was told to avoid, EdgeSift removes chunks of the prompt and reruns the same check. It keeps an edit only if the failure persists. You can inspect every attempt and save the shortest failing example it found alongside the original.",
      tech: ["Python", "FastAPI", "React", "SQLite"],
      metrics: ["Side-by-side model comparisons", "Failure reduction with an evaluation budget", "Save reduced inputs as regression tests"],
      links: { github: "https://github.com/aaryapatel9/EdgeSift" },
    },
    {
      index: "02",
      title: "DiffProof",
      art: "diffproof",
      category: ["AI Code Review", "Developer Tools"],
      description: "I built DiffProof to help reviewers check what a pull request promises against what the code actually changes. It breaks the description into individual claims and pairs each one with a source quote and evidence from the diff, tests or CI runs.",
      detail: "A failed CI check contradicts a claim that every check passed. A claim of 40% lower latency without a benchmark gets a different verdict: insufficient evidence. I used rules for facts like file counts and CI status, and added a validator that rejects citations to evidence the tool never collected.",
      tech: ["TypeScript", "React", "FastAPI", "Groq"],
      metrics: ["Five-claim demo without credentials", "Eight synthetic pull requests", "Two claim extraction cases"],
      links: { github: "https://github.com/aaryapatel9/DiffProof" },
    },
    {
      index: "03",
      title: "EmoSense",
      art: "emosense",
      category: ["NLP", "Deep Learning"],
      description:
        "A sentence like “I’m excited about the offer, but nervous about moving” can express more than one emotion. I fine-tuned BERT on GoEmotions to score 28 labels independently, so excitement and nervousness can appear together.",
      detail: "I trained the model with binary cross-entropy and built a Flask interface where you can adjust the threshold for showing predictions. I tracked macro F1 to give rare emotions equal weight and micro F1 to measure performance across all predictions.",
      tech: ["PyTorch", "BERT", "Transformers", "Scikit-Learn", "Flask"],
      metrics: ["Macro F1 ~ 0.46", "Micro F1 ~ 0.57", "28 emotion categories"],
      links: { github: "https://github.com/aaryapatel9/EmoSense" },
    },
    {
      index: "04",
      title: "AutoML Framework",
      art: "automl",
      category: ["AutoML", "Optimization"],
      description:
        "An AutoML framework that automates hyperparameter search across 17 machine learning algorithms using Bayesian optimization (TPE).",
      tech: ["Scikit-Learn", "Optuna", "Seaborn", "Object-Oriented Design"],
      metrics: ["97%+ F1-score", "Trials reduced by ~75%", "17 ML algorithms"],
      links: { github: "https://github.com/aaryapatel9/AutoML" },
    },
    {
      index: "05",
      title: "RasoiHQ",
      art: "rasoi",
      category: ["Full Stack", "Restaurant Operations"],
      description: "A multi-branch restaurant system connecting mobile self-ordering, point-of-sale, kitchen workflows and reporting.",
      tech: ["Vite", "JavaScript", "FastAPI", "PostgreSQL"],
      metrics: ["Multi-branch reporting", "Mobile self-ordering"],
      links: { github: "https://github.com/aaryapatel9/RasoiHQ" },
    },
    {
      index: "06",
      title: "CareerLens",
      art: "careerlens",
      category: ["RAG", "Full Stack"],
      description:
        "A live job market intelligence system that transforms 10K+ raw employment data points into career insights, with scraping, analytics and a RAG-powered chatbot.",
      tech: ["ReactJS", "FastAPI", "RAG", "PostgreSQL", "BeautifulSoup"],
      metrics: ["Job scraping", "RAG chatbot", "10K+ job records"],
      links: { github: "https://github.com/kiahcodes/CareerLens" },
    },
    {
      index: "07",
      title: "Duplicate Question Checker",
      art: "duplicates",
      category: ["NLP", "Classification"],
      description: "Detect when two differently worded questions ask the same thing using a classifier trained on Quora question pairs.",
      tech: ["Python", "XGBoost"],
      metrics: ["Quora Question Pairs", "Confusion matrix evaluation"],
      links: { github: "https://github.com/aaryapatel9/duplicate-question-checker" },
    },
  ],

  openSource: {
    summary:
      "Open and merged pull requests authored across public GitHub repositories.",
    /**
     * Featured pull requests shown first (in this exact order) before expanding.
     * Format: "owner/repo#number"
     */
    featured: [
      "Priyanshu-byte-coder/contributor-magnet#23",
      "Priyanshu-byte-coder/devtrack#4994",
      "Priyanshu-byte-coder/devtrack#5106",
      "Priyanshu-byte-coder/devtrack#4800",
    ],
    /** Repositories excluded from the Open Source section (case-insensitive). */
    excludedRepos: ["Mohit-25-tech/practical1"],
    githubSearchUrl:
      "https://github.com/pulls/search?q=is%3Apr+author%3Aaaryapatel9+%28is%3Aopen+OR+is%3Amerged%29+sort%3Aupdated-desc",
  },

  education: {
    heading: "Built Through Learning",
    intro:
      "A mix of formal education, applied coursework and national-level hackathons that shaped how I think about building intelligent systems.",
    foundation: {
      tag: "AI/ML",
      title: "The Beginning",
      text: "My journey into AI started with a simple curiosity about how machines learn — and grew into a B.Tech in AI/ML at Nirma University, where I keep turning that curiosity into shipped projects.",
    },
    items: [
      {
        tag: "CERT",
        title: "ML Specialization",
        place: "deeplearning.ai",
        text: "Machine learning and applied deep learning coursework — from fundamentals to building and tuning neural networks.",
        highlight: true,
      },
      {
        tag: "2025",
        title: "Smart India Hackathon",
        place: "Shortlisted — National Level",
        text: "Shortlisted for the national level of the 2025 edition — recognised at the national level for the 2025 Smart India Hackathon.",
        highlight: false,
      },
    ],
    record: {
      tag: "B.TECH",
      title: "B.Tech AI/ML — Nirma University",
      text: "Core coursework in artificial intelligence, machine learning, data structures and software engineering.",
      cgpa: "8.27",
      cgpaMax: "10.0",
    },
  },

  contact: {
    heading: "Let's Create Something",
    text: "Have a role in mind, a product idea to explore, or simply want to start a conversation? I'd love to hear what you're working on — whether it's machine learning, LLMs or a full product.",
    replyNote: "Usually replies within 24 hours",
    asideTitle: "Open to discussing new projects and opportunities in AI/ML.",
  },

  footer: {
    punchline: "Let's Bring Ideas To Life",
    columns: [
      {
        title: "Essentials",
        links: [
          { label: "Home", href: "#home" },
          { label: "About Me", href: "#about" },
          { label: "My Skills", href: "#skills" },
          { label: "My Work", href: "#projects" },
          { label: "Open Source", href: "#open-source" },
          { label: "Education", href: "#education" },
        ],
      },
      {
        title: "Expertise",
        links: [
          { label: "AI & ML Engineering", href: "#skills" },
          { label: "Deep Learning & NLP", href: "#skills" },
          { label: "LLMs & RAG", href: "#skills" },
          { label: "Backend & APIs", href: "#skills" },
          { label: "Dev Activity", href: "#activity" },
        ],
      },
      {
        title: "Social Info",
        links: [
          { label: "GitHub", href: "https://github.com/aaryapatel9", external: true },
          { label: "LinkedIn", href: "https://www.linkedin.com/in/aarya-r-patel/", external: true },
          { label: "LeetCode", href: "https://leetcode.com/u/24bam003/", external: true },
          { label: "Email", href: "mailto:patelaaryar@gmail.com" },
        ],
      },
    ],
    marquee: ["AI/ML", "Deep Learning", "LLMs", "RAG", "Full Stack", "Open Source", "NLP", "Problem Solving"],
  },
} as const;

export type Portfolio = typeof portfolio;


