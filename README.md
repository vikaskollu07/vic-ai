# Personal Interview Brain & Real-Time Interview Copilot

An enterprise, production-grade real-time interview assistant and career knowledge index designed to aid engineers (explicitly tailored for **Vikas**) during technical assessments, system-design drills, and behavioral STAR-format evaluations.

The system utilizes safe browser Speech SDK micro-buffers to transcribe live questions, maps context to a structured SQL/Json career index, query matching STAR stories, and leverages **Google Gemini models** to formulate talking points seamlessly under 3 seconds.

---

## 🏗️ Architecture Diagram

```
                 🎤 [Live Interviewer Speech]
                            │
                            ▼ (Sub-second low-latency streaming)
                  🗣️ [Web Speech SDK Parser]
                            │
                            ▼ (Plaintext question string)
               🌐 [Express API Endpoint: /api/copilot/suggest]
                 │          │
                 │          ├─► 🗃️ [Career DB Vector Search matching Vikas]
                 │          │     ├── Skills Cloud
                 │          │     ├── Job achievements
                 │          │     └── Polished STAR Stories
                 │          │
                 │          └─► 💡 [System Prompt Context Injector]
                 │                └── AppSettings Constraints
                 ▼
     🤖 [Gemini AI Suggestion Agent]
           │
           ▼ (Structured JSON Return)
     📊 [Modern React Interface & Auditory Telemetry]
           ├── Quick Answer Panel
           ├── Metric-Driven Bulleted Details
           ├── Professional STAR Storyboards
           ├── Recruiter Wording Pitch
           ├── Technical deep-dives (Java, Python, SQL, ML, DL)
           ├── Predicted Follow-Up Questions (Top 5)
           └── Real-Time Auditory Text-to-Speech Coach
```

---

## 📂 Project Structure

```
interview_copilot/
├── dist/                          # Compiled Production bundle CJS + HTML
├── src/
│   ├── components/
│   │   ├── DashboardTab.tsx       # Initial portfolio and certifications stats
│   │   ├── LiveInterviewTab.tsx   # Real-time microphone listener, presets, and AI output cards
│   │   ├── ResumeBrainTab.tsx     # Extractor and structured career editor
│   │   ├── StarStoriesTab.tsx     # Behavior matrix story authoring tool
│   │   ├── TechnicalPrepTab.tsx   # High-performance JVM/SQL flashcard deck
│   │   ├── InterviewHistoryTab.tsx# Historical logs, averages, scores report tracker
│   │   └── SettingsTab.tsx        # LLM temperature limits, vocal synthesis configurations
│   ├── types.ts                   # Strongly typed interface structures
│   ├── defaultData.ts             # Injected career baseline data for Vikas
│   ├── main.tsx                   # Render bootstrap
│   └── index.css                  # Tailwinds CSS directive imports
├── server.ts                      # Express API gateway & proxy server (Gemini backend)
├── package.json                   # Module tasks configuration scripts
├── tsconfig.json                  # Compiler specs
├── vite.config.ts                 # Dev HMR server settings
├── .env.example                   # Baseline secret environmental keys
└── README.md                      # Architecture manuals and installations
```

---

## 🛠️ Local Machine Setup & Installation

### 1. System Requirements
- **Node.js**: v18 or v20+ recommended.
- **NPM** or **Yarn** package manager.
- A modern browser with Microphone permissions (Google Chrome, MS Edge, Safari).

### 2. Live Installation Commands
```bash
# Clone the repository directory
git clone <repository-url>
cd interview_copilot

# Install package dependencies
npm install

# Setup environmental variable values
cp .env.example .env
```
Open `.env` and fill in your secure Gemini API credentials:
```env
GEMINI_API_KEY="AIzaSyYourSecretKeyHere"
```

### 3. Launch Development Server
```bash
npm run dev
```
The server will boot locally on: `http://localhost:3000`

### 4. Build and Compile for Production
```bash
npm run build
```
This generates optimized static client code inside `/dist` and compiles our production microservice inside `/dist/server.cjs`.

### 5. Start Production Server
```bash
npm start
```

---

## 🚀 Production Deployment Guidelines

The server is fully set up for horizontal container services like **Google Cloud Run** or **AWS Fargate**:

1. **Docker Containerization**:
   Create a basic `Dockerfile`:
   ```dockerfile
   FROM node:20-alpine
   WORKDIR /app
   COPY package*.json ./
   RUN npm ci
   COPY . .
   RUN npm run build
   ENV NODE_ENV=production
   EXPOSE 3000
   CMD ["npm", "start"]
   ```

2. **GCP Cloud Run Deploy command**:
   ```bash
   gcloud run deploy interview-copilot \
     --source . \
     --port 3000 \
     --set-env-vars="GEMINI_API_KEY=AIzaSySecret..." \
     --allow-unauthenticated
   ```

---

## 🏆 Personal Safeguard Principles

- **Silence Operation**: The system does not transmit audio coordinates or speak on your behalf during active video channels. It operates fully as a local teleprompter/guide display screen.
- **Zero Hallucination Anchors**: Prompt injection structures force the model templates to ground answers exclusively in metrics, technologies, and achievements outlined in your active Resume Brain module.
