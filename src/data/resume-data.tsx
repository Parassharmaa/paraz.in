import {
  GitHubIcon,
  GoogleScholarIcon,
  LinkedInIcon,
  XIcon,
} from "@/components/icons";

export const RESUME_DATA = {
  name: "Paras Sharma",
  initials: "PS",
  location: "Tokyo, Japan",
  locationLink: null,
  about: "Read, Write, Execute",
  summary:
    "Paras Sharma is a software engineer in Tokyo. He works with the Autify team on Genesis and Aximo. His work also includes Kumoba and Kidaura.",
  avatarUrl: "paraz.png",
  personalWebsiteUrl: "https://paraz.in",
  contact: {
    email: "mail2paras.s@gmail.com",
    tel: null,
    social: [
      {
        name: "GitHub",
        url: "https://github.com/Parassharmaa",
        icon: GitHubIcon,
      },
      {
        name: "LinkedIn",
        url: "https://www.linkedin.com/in/parasharma/",
        icon: LinkedInIcon,
      },
      {
        name: "X",
        url: "https://x.com/int2float",
        icon: XIcon,
      },
      {
        name: "Google Scholar",
        url: "https://scholar.google.com/citations?user=tUN0lfwAAAAJ&hl=en",
        icon: GoogleScholarIcon,
      },
    ],
  },
  education: [
    {
      school: "Guru Nanak Dev University",
      degree: "B.Tech. in Computer Science and Engineering · GPA 8.9/10",
      start: "2015",
      end: "2019",
    },
  ],
  work: [
    {
      company: "Autify",
      period: "Oct 2024 – Present",
      link: "https://autify.com",
      badges: ["Tokyo"],
      title: "Senior Software Engineer and Technical Lead",
      logo: null,
      start: "2024",
      end: null,
      description:
        "Our team works on Genesis agents that turn requirements and code into tests. I’ve worked on Aximo’s browser and mobile testing tools, including how agents choose tools and resume interrupted tests.",
    },
    {
      company: "Kidaura",
      period: "Mar 2019 – Aug 2024",
      link: "https://kidaura.in",
      badges: [],
      title: "Director and Co-Founder, Technology",
      logo: null,
      start: "2019",
      end: "2024",
      description:
        "As a co-founder, I worked with clinicians and engineers on ScreenPlay, a game-based screening tool, and Kidaura Care, a platform for therapy teams. We took ScreenPlay through field testing and published a patent application.",
    },
    {
      company: "Salzburg Global Seminar",
      period: "Jun 2023 – Present",
      link: "https://www.salzburgglobal.org/people?userID=44668&viewType=1&cHash=0acf66255d70bad82364f9a8cf975cb7",
      badges: [],
      title: "Fellow",
      logo: null,
      start: "2023",
      end: null,
      description:
        "I joined the 2023 Japan-India Transformative Technology Network, a fellowship for people working on technology in both countries.",
    },
    {
      company: "Independent",
      period: "Jan 2017 – Mar 2020",
      link: null,
      badges: ["Remote"],
      title: "Data, ML and Full-Stack Engineer",
      logo: null,
      start: "2017",
      end: "2020",
      description:
        "I worked with early-stage teams on Node.js and Python APIs, React apps and machine learning prototypes.",
    },
  ],
  research: [
    {
      title: "Flash Flood Susceptibility Mapping",
      fullTitle:
        "Flood Risk Follows Valleys, Not Grids: Graph Neural Networks for Flash Flood Susceptibility Mapping in Himachal Pradesh with Conformal Uncertainty Quantification",
      description:
        "Swastika Sharma and I linked 460 sub-watersheds in Himachal Pradesh to study how upstream flooding affects downstream risk. In our paper, GraphSAGE scored 0.978 AUC when we held out one river basin at a time.",
      year: "2026",
      tags: ["GNN", "Remote Sensing", "Conformal Prediction", "Flood Mapping"],
      links: {
        paper: "https://arxiv.org/abs/2603.15681",
        code: "https://github.com/Parassharmaa/flash-flood-zones-hp",
      },
    },
    {
      title: "WhisperGate",
      fullTitle:
        "WhisperGate: Silence-Aware Gating for Hallucination-Free Speech Recognition with Frozen Whisper",
      description:
        "WhisperGate checks for speech before Whisper decodes the audio. In tests with attention bias, Whisper Tiny produced no false transcripts on silence or white noise. Word error rate on clean speech changed from 8.21% to 8.24%.",
      year: "2026",
      tags: ["ASR", "Whisper", "Hallucination", "Gating"],
      links: {
        paper:
          "https://github.com/Parassharmaa/whisper-gate/blob/main/paper/main.pdf",
        code: "https://github.com/Parassharmaa/whisper-gate",
      },
    },
    {
      title: "Pulse-Driven Neural Architecture (PDNA)",
      fullTitle:
        "Pulse-Driven Neural Architecture: Learnable Oscillatory Dynamics for Robust Continuous-Time Sequence Processing",
      description:
        "This study tested whether learned rhythms help a network handle gaps in a sequence of handwritten digits. Across five runs, the pulse variant gained 4.62 percentage points over the baseline on the multi-gap test.",
      year: "2026",
      tags: ["Neural ODE", "Oscillations", "CfC", "Sequence Modeling"],
      links: {
        paper: "https://arxiv.org/abs/2603.00153",
        code: "https://github.com/Parassharmaa/pdna",
      },
    },
  ],
  projects: [
    {
      title: "Buddy",
      techStack: ["Kotlin", "Android", "Gradle"],
      description:
        "An Android assistant in Kotlin. My work included provider setup checks, cancellation and Gradle tests. The app is still in development.",
      link: { href: "https://github.com/Parassharmaa/buddy" },
    },
    {
      title: "Mempool",
      techStack: ["Qwen3", "Model routing", "Evaluation"],
      description:
        "A small model router that chooses a worker, asks for verification or abstains. The first experiments used a frozen Qwen3 0.6B model. The evaluation set was too small to draw conclusions about production use.",
      link: { href: "https://github.com/Parassharmaa/mempool" },
    },
    {
      title: "Kumoba",
      techStack: ["Rust", "Virtual Machines", "TypeScript SDK", "AI Agents"],
      description:
        "An open-source sandbox for AI agents. Each agent gets its own virtual machine on Linux or macOS. The project includes a command line, Rust and TypeScript SDKs, and a browser view of the agent’s desktop.",
      link: { href: "https://kumoba.dev/" },
    },
    {
      title: "SO-101 Car Parking",
      techStack: ["Robotics", "MuJoCo", "LeRobot", "pi0.5"],
      description:
        "A robot arm learned from 280 scripted demonstrations in MuJoCo. In 20 evaluation scenes, two cars ended partly inside the correct bay and none parked fully.",
      link: { href: "https://github.com/Parassharmaa/so101-car-parking" },
    },
    {
      title: "System One Eval",
      techStack: ["AI Evals", "Structured Decisions", "Hugging Face"],
      description:
        "A collection of 60 synthetic tasks with 70 questions about rules, schedules and structured data. A task passes only when every answer is correct. The dataset includes the answers, explanations and scoring script.",
      link: {
        href: "https://huggingface.co/datasets/blazeofchi/system-one-eval",
      },
    },
    {
      title: "Aural One",
      techStack: ["Native Audio", "Model Training", "Python", "Evaluation"],
      description:
        "An experiment with Gemma 4 E2B that scores possible answers from audio and text. In tests using voices excluded from training, emotion recognition varied by language.",
      link: { href: "https://github.com/Parassharmaa/aural-one" },
    },
    {
      title: "Mimi",
      techStack: ["Swift", "MLX", "Speech", "Local Translation", "macOS"],
      description:
        "A macOS app for local English and Japanese transcription and translation. The project includes a 73.4 MB translation pack and a 200-case benchmark.",
      link: { href: "https://github.com/Parassharmaa/mimi" },
    },
    {
      title: "Turtle",
      techStack: ["VLM", "CNC", "Android", "Mobile Use Agent"],
      description:
        "An Android agent that uses screen images and ADB to tap a phone. A separate experiment used a stylus mounted on a Bambu Lab A1. Agent control of the stylus still needs calibration.",
      link: { href: "https://github.com/Parassharmaa/project-turtle" },
    },
    {
      title: "CoWrite",
      techStack: ["Rust", "Tauri", "React", "macOS"],
      description:
        "CoWrite is a macOS writing assistant built with Tauri. Select text to correct grammar, shorten it or change the tone. The project includes a worker that handles rewrite requests.",
      link: { href: "https://github.com/Parassharmaa/cowrite" },
    },
    {
      title: "Video Assessment for Behavioral Conditions",
      techStack: ["Gemini", "Multimodal AI", "Iceberg Model"],
      description:
        "An exploration of how Gemini and the Iceberg Model can help interpret observations from short video clips.",
    },
    {
      title: "Phil AI: AI Cursor",
      techStack: ["Chrome Extension", "LLMs", "Web Automation"],
      description:
        "Phil is a browser extension that uses a numbered grid to identify where to click. It asks a language model for the next action and can use the page structure to fill forms.",
      link: { href: "https://github.com/Parassharmaa/phil-ai" },
    },
    {
      title: "agent-fetch",
      techStack: ["Rust", "npm", "Security", "AI Agents", "HTTP Client"],
      description:
        "A Rust HTTP client for AI agents, also available for Node.js. It lets developers restrict which domains an agent can contact, block private network addresses and limit requests.",
      link: { href: "https://github.com/Parassharmaa/agent-fetch" },
    },
    {
      title: "agent-sandbox",
      techStack: ["WASM", "WASI", "Sandbox", "AI Agents"],
      description:
        "An embeddable WebAssembly sandbox with a shell, a JavaScript runtime and more than 80 command-line tools. Agents can work with files and run scripts without starting a virtual machine.",
      link: { href: "https://github.com/Parassharmaa/agent-sandbox" },
    },
  ],
} as const;
