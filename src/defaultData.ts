import { UserProfile, StarStory, AppSettings } from "./types";

export const DEFAULT_PROFILE: UserProfile = {
  name: "Vikas",
  professionalBackground: "Versatile Software Engineer, AI Engineer, and High-Performance Cloud Data Architect with deep expertise across Java engineering foundations, machine learning pipelines, and cloud-scale data engineering. Specializes in designing robust LLM workflows on GCP, building custom RAG frameworks, and optimizing transactional SQL databases and JVM microservices.",
  skills: [
    "Java", "Python", "SQL", "Machine Learning", "Deep Learning", "NLP", 
    "Data Analytics", "Data Science", "OpenAI APIs", "LangChain", 
    "Hugging Face", "Automation Networks", "Power BI", "Tableau", 
    "Git", "REST APIs", "Spring Boot", "JVM Tuning", "Google Cloud Platform (GCP)", "BigQuery"
  ],
  areasOfInterest: [
    "AI Engineering", "Machine Learning Engineering", "Data Analytics", 
    "Cloud Engineering", "Generative AI", "Automation Systems"
  ],
  education: [
    "Master of Science in Computer Science & Intelligent Systems (AI Specialization)",
    "Bachelor of Engineering in Computer Science & Software Engineering"
  ],
  experience: [
    {
      role: "Lead AI & Cloud Software Engineer",
      company: "Apex Automation & Data Systems",
      period: "2024 - Present",
      highlights: [
        "Architected a scalable serverless agentic framework in Java Spring Boot and LangChain4j, processing 1.5M transactions/day.",
        "Engineered real-time streaming pipelines fetching from Apache Kafka into BigQuery, reducing data ingestion latency by 42%.",
        "Fine-tuned Hugging Face transformer models for domain-specific NLP intelligence, yielding 94.6% classification accuracy."
      ]
    },
    {
      role: "Senior Cloud & Enterprise Java Developer",
      company: "Cognitive Solutions Corp",
      period: "2021 - 2024",
      highlights: [
        "Refactored complex legacy enterprise .NET and Java systems, moving to microservices on GCP and cutting cloud compute spend by 30%.",
        "Implemented high-performance window functions and index optimization routines in PostgreSQL, reducing query execution times from seconds to sub-milliseconds.",
        "Built custom Tableau/Power BI analytical scorecards driving live operations telemetry, presenting KPIs to executive stakeholders."
      ]
    },
    {
      role: "ML & Software Engineer",
      company: "Nexus Tech Services",
      period: "2019 - 2021",
      highlights: [
        "Trained and deployed regression and clustering models predicting device failure telemetry, saving $120k annually in preventative support.",
        "Developed custom automation scripts in Python (Pandas, NumPy, requests) that automated third-party REST API integrations and manual CSV processing."
      ]
    }
  ],
  projects: [
    {
      name: "Enterprise Chat-with-Docs RAG Pipeline",
      techStack: ["Python", "LangChain", "OpenAI APIs", "VectorDB", "REST APIs"],
      description: "Designed a multi-source documentation QA system utilizing recursive text splitters, cosine similarity embeddings, and an interactive frontend with semantic search grounding."
    },
    {
      name: "Spring Boot Microservices & Database Optimization",
      techStack: ["Java", "Spring Boot", "SQL", "GCP", "PostgreSQL"],
      description: "Built the unified transaction gateway handling low-latency REST API orders, using Spring Boot JPA caching, Liquibase schema tracks, and PostgreSQL window function dashboards."
    },
    {
      name: "Predictive Equipment Health Telemetry Stream",
      techStack: ["Python", "Machine Learning", "Tableau", "Git"],
      description: "Implemented custom Scikit-Learn pipelines tracking real-time device vibrations and operating metrics. Visualized predictive insights in Tableau dashboards."
    }
  ],
  certifications: [
    "Google Cloud Certified - Professional Data Engineer",
    "TensorFlow Certified Developer",
    "Oracle Certified Professional: Java SE Coordinator"
  ],
  previousInterviewNotes: "Demonstrate strong hands-on ownership of the full-stack architecture. Focus heavily on actual system design tradeoffs (like PostgreSQL read-replicas vs. Redis caching) and real metric outcomes (e.g. 42% ingestion speedup, cloud cost reductions)."
};

export const DEFAULT_STAR_STORIES: StarStory[] = [
  {
    id: "star-1",
    title: "Resolving BigQuery Streaming Bottle-Neck",
    category: "Problem Solving",
    situation: "Vikas's ingestion pipelines for Kafka stream logs were losing nearly 5% of records during high peak loads because BigQuery API write quotas were returning rate-limit exhaustions.",
    task: "Vikas was tasked with modifying the ingestion logic to guarantee zero logs loss and maintain sub-second delivery latency under 3x traffic surges.",
    action: "He designed an in-memory batching buffer on the Java consumer layer. It collected records into 500ms sliding windows, and used CompletableFuture threads to issue asynchronous batch loads into BigQuery.",
    result: "This eliminated API throttle errors completely, secured flawless delivery for 1.5M transactions daily, and shaved cloud API cost overheads by 18%.",
    skillsInvolved: ["Java", "GCP", "REST APIs", "SQL", "Automation Networks"],
  },
  {
    id: "star-2",
    title: "Securing Client RAG Data Privacy Isolation",
    category: "Technical",
    situation: "A enterprise customer was worried about internal project data leaking between user roles while using our unified generative AI document system.",
    task: "He needed to build a robust metadata filtering layers for vector search retrievals without hampering response speed.",
    action: "Vikas integrated custom JSON Web Token claims decoding inside a custom LangChain retrieval middleware. He stored role IDs directly alongside raw vectors, and injected filter maps dynamically on query execution.",
    result: "This achieved 100% role separation on standard vector search queries and added only 12ms to downstream search latency.",
    skillsInvolved: ["Generative AI", "LangChain", "OpenAI APIs", "Python"],
  }
];

export const TECHNICAL_PREP_TOPICS = [
  {
    id: "java",
    category: "Java Foundations",
    description: "OOP, Collections, Multithreading, Streams, JVM, Spring Boot microservices.",
    questions: [
      {
        q: "Explain the difference between ConcurrentHashMap and a synchronized HashMap in Java, and how does it achieve high throughput?",
        a: "A synchronized Map locks the entire collection on any action, serializing read/write operations and creating severe bottlenecks. ConcurrentHashMap achieves high parallel throughput using a lock-striping mechanism (or Node-level synchronized blocks and CAS operations in Java 8+). It locks only the specific bucket or segment being modified, allowing multiple threads to read and write non-overlapping data simultaneously without blocking."
      },
      {
        q: "What are Java Streams, and how do map() and flatMap() processes differ?",
        a: "Streams provide a declarative way to process collections as sequential pipelines. map() performs a 1-to-1 transformation, outputting one element for each stream item. flatMap() performs a 1-to-many transformation, flattening nested collections (like a list of lists) into a single stream of base elements, which is key for complex parsing structures."
      },
      {
        q: "Explain Spring Boot Dependency Injection (DI) and lifecycle hooks.",
        a: "Dependency Injection manages object dependencies at runtime using the application context. Core lifecycle hooks include @PostConstruct (runs after instantiation and property injection), @PreDestroy (runs before bean destruction), and custom BeanPostProcessor callbacks."
      }
    ]
  },
  {
    id: "python",
    category: "Python & Data Science",
    description: "OOP, APIs, Pandas, NumPy, data manipulation pipelines.",
    questions: [
      {
        q: "Explain how Python's Global Interpreter Lock (GIL) impacts multi-threading, and how you bypass it for cpu-bound tasks.",
        a: "The GIL prevents multiple native threads from executing Python bytecodes at once, protecting memory against race conditions. For CPU-bound tasks (e.g. data processing or model training), multi-threading doesn't provide physical speedup. To bypass the GIL, we use the multiprocessing package (which spawns separate OS processes with disjoint memory spaces) or offload computation to native C/C++ compiled libraries (e.g. NumPy, PyTorch)."
      },
      {
        q: "Compare Pandas loc and iloc, and discuss performance tips on vast DataFrames.",
        a: "loc selects data using explicit string labels (index or column names), whereas iloc selects data using integer indices (positions). Performance tips include replacing slow .apply() loops with vectorized NumPy expressions, specifying datatypes (categories or small floats) upon load, and utilizing parquet chunk-loads."
      }
    ]
  },
  {
    id: "sql",
    category: "SQL & Optimizations",
    description: "Joins, Window Functions, Index Tuning, Plan Analysis.",
    questions: [
      {
        q: "What are Window Functions, and how do ROW_NUMBER(), RANK(), and DENSE_RANK() differ?",
        a: "Window functions compute aggregated attributes over a partitioned window without collapsing rows. ROW_NUMBER() assigns sequential unique values starting from 1. RANK() assigns identical values on dual ties but skips consecutive numbers (e.g. 1, 2, 2, 4). DENSE_RANK() assigns identical values on ties but keeps sequential spacing intact (e.g. 1, 2, 2, 3)."
      },
      {
        q: "How do you identify and fix slow database queries?",
        a: "Execute an EXPLAIN ANALYZE on the SQL execution. Inspect for full-table sequential scans being executed on target filter columns, and add B-Tree or Hash indexes. Other options include rewriting subqueries as nested JOINs, utilizing materialized views for complex KPI aggregations, and setting up appropriate read-replicas."
      }
    ]
  },
  {
    id: "ml",
    category: "Machine Learning & DL",
    description: "Regression, Classification, CNN, RNN, Transformers, Feature Engineering.",
    questions: [
      {
        q: "Explain how self-attention works in Transformer architectures.",
        a: "Self-attention computes a set of three vectors (Query, Key, and Value) for each input token. It multiplies the Query vector of a target word by the Key vectors of all other words, applies a Softmax normalizing function to get relative weights (affinity), and multiplies these weights by the Value vectors. This allows the model to capture far-off contextual associations regardless of physical word distances."
      },
      {
        q: "What is Overfitting, and how do you mitigate it?",
        a: "Overfitting is when a model learns training noise rather than general patterns, yielding poor predictions on unseen datasets. Mitigation tactics include L1/L2 regularization, dropout nodes in Deep Learning layers, cross-validation partitions, early stopping, and simplifying model hyperparameters."
      }
    ]
  },
  {
    id: "genai",
    category: "Generative AI & RAG",
    description: "RAG frameworks, Vector Databases, LangChain, Agents, Prompt design.",
    questions: [
      {
        q: "What is Retrieval-Augmented Generation (RAG) and why is it superior to pure fine-tuning for proprietary context querying?",
        a: "RAG retrieves relevant documentation pieces from a customized vector database based on semantic user query matches, injecting those fragments as live context directly into the LLM system prompt. RAG is cheaper than fine-tuning, dynamic (updating database articles instantly without retraining models), yields real source citations, and reduces hallucinations."
      },
      {
        q: "Explain the concept of an AI Agent and how standard prompting loop differs.",
        a: "Standard prompting is a single-turn linear feedback. AI Agents utilize a loop of Reasoning and Action (ReAct). The agent receives a prompt, formulates a thought, selects a tool to call (e.g., search web, compile local code, look up database), receives the output, and iteratively reasons about the final task resolution."
      }
    ]
  }
];

export const DEFAULT_SETTINGS: AppSettings = {
  voiceSpeedSpeed: 1.0,
  modelName: "gemini-3.5-flash",
  temperature: 0.5,
  continuousListening: true,
  voiceSynthesisEnabled: false,
  customSystemPrompt: "Prioritize clear, natural phrasing suited to executive technical interviews. When asked about code, give clean, idiomatic suggestions."
};
