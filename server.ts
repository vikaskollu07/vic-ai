import express, { Request, Response } from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));

// Initialize GoogleGenAI.
// It will look for process.env.GEMINI_API_KEY.
// We set 'User-Agent' to 'aistudio-build' inside httpOptions as required.
let ai: GoogleGenAI | null = null;
try {
  const apiKey = process.env.GEMINI_API_KEY || "";
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
} catch (err) {
  console.error("Failed to initialize GoogleGenAI:", err);
}

/**
 * Robust helper function to execute generateContent with exponential backoff retry and automatic model fallbacks.
 * Specifically handles temporary high demand (503), rate limits (429), and unknown model configuration issues.
 */
async function generateContentWithRetry(
  aiClient: GoogleGenAI,
  params: {
    model: string;
    contents: any;
    config?: any;
  }
): Promise<any> {
  const requestedModel = params.model;
  
  // Dynamic list of fallbacks based on requested model
  const fallbackModels = [
    requestedModel,
    "gemini-3.5-flash",
    "gemini-3.1-flash-lite",
    "gemini-flash-latest"
  ];
  
  const uniqueModels = Array.from(new Set(fallbackModels)).filter(Boolean);
  let lastError: any = null;

  for (const model of uniqueModels) {
    const maxRetries = 3;
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`[Gemini API] Requesting ${model} (Attempt ${attempt}/${maxRetries} for this model)`);
        const response = await aiClient.models.generateContent({
          ...params,
          model: model,
        });
        
        console.log(`[Gemini API] Successfully completed generation with model: ${model}`);
        return response;
      } catch (err: any) {
        lastError = err;
        
        // Extract status or code of failure
        const status = err?.status || err?.statusCode || (err?.error && typeof err.error === 'object' && err.error.code) || 0;
        const message = err?.message || "";
        
        console.warn(`[Gemini API] Error on model ${model}, attempt ${attempt}: [Status: ${status}] ${message}`);

        // If it's a 400 or other non-retriable argument validation error, try next model or stop
        if (status === 400 || message.includes("INVALID_ARGUMENT") || message.includes("not found")) {
          console.warn(`[Gemini API] Non-retryable error on model ${model}, skipping to next fallback...`);
          break; 
        }

        if (attempt === maxRetries) {
          console.warn(`[Gemini API] All ${maxRetries} attempts exhausted for model ${model}.`);
          break;
        }

        // Exponential backoff
        const delayMs = attempt * 1200;
        console.log(`[Gemini API] Backing off. Retrying in ${delayMs}ms...`);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }

  throw lastError || new Error("All fallback models and retries failed.");
}

// Simple health check
app.get("/api/health", (req: Request, res: Response) => {
  res.json({ status: "ok", initialized: !!ai });
});

// Endpoint: AI Interview Suggestions Engine
app.post("/api/copilot/suggest", async (req: Request, res: Response): Promise<void> => {
  const { question, profile, starStories, previousLogs, settings } = req.body;

  if (!ai) {
    res.status(500).json({ error: "Gemini API client not initialized. Please ensure GEMINI_API_KEY is configured in your Settings > Secrets panel." });
    return;
  }

  if (!question || typeof question !== "string") {
    res.status(400).json({ error: "Interviewer question is required" });
    return;
  }

  const modelToUse = settings?.modelName || "gemini-3.5-flash";
  const temp = settings?.temperature || 0.7;

  // Let's create a rich, structured prompt that instructs Gemini to formulate response
  const systemInstruction = `You are a real-time, production-grade Interactive Interview Copilot and Career Brain.
Your mission is to support Vikas (the candidate) during a live technical or behavioral interview.
Do NOT speak on Vikas's behalf or pretend to attend. Vikas is speaking for himself; you are his silent co-pilot.

Candidate Details (Vikas):
Name: Vikas
Profile/skills/experience specified in context. Use actual project experiences, STAR stories, and bulleted highlights.

Respond ONLY with a valid JSON object matching this schema:
{
  "question": "The input question",
  "category": "Behavioral / Technical / Coding / System Design / Leadership / Resume Based / Experience Based / Situational / HR Screening / Cloud / Machine Learning / Data Analytics / Generative AI",
  "confidenceScore": 1-100 score indicating how well Vikas's background matches this specific question,
  "answers": {
    "quick": "Short professional 2-3 sentence talking point answer tailored specifically to Vikas's skill sets",
    "detailed": "Detailed response with structured bulleted key achievements or core logic",
    "star": "Full story in STAR format (Situation, Task, Action, Result) drawing on Vikas's personal stories if relevant, otherwise formulated beautifully using Vikas's skills",
    "recruiter": "A warm, high-integrity recruiter-friendly answer emphasizing business values, reliability, and team leadership",
    "deepDive": "A robust technical deep-dive explanation with architecture, components, API configurations, or code logic (especially if a technical question on Java, Python, SQL, ML, DL, Clouds, Spark, Spring, etc.)"
  },
  "followUps": [
    {
      "question": "First possible consecutive follow-up question",
      "suggestedAnswer": "How Vikas can answer it based on his background",
      "keywords": ["keyword1", "keyword2"]
    },
    ... (maximum 5 entries)
  ],
  "coachFeedback": {
    "missingPoints": ["Actionable specific items or missing keywords that Vikas needs to mention (e.g. mention specific Java Streams, Spring Boot injection, SQL Joins overhead, RAG embeddings, vector retrieval, etc.)"],
    "betterWording": ["A cleaner, punchier, less robotic way to state certain concepts"],
    "strongerExamples": ["Concrete experience metrics or details from Vikas's background to cite"],
    "confidenceRating": 1-100 rating based on how clear and suitable Vikas's resume is for this question,
    "communicationScore": 1-100 score based on question complexity vs Vikas's listed experience levels
  },
  "keywordsToMention": ["Important high-value terminology, libraries, or concepts to weave into the answer"]
}

Guidelines for Writing:
- Tone: Natural, conversational, highly professional, realistic engineering depth. No generic boilerplate AI filler text (like 'I am thrilled to...', 'Indeed, ...').
- Match actual skills: Java, Python, SQL, Machine Learning, Deep Learning, NLP, Data Analytics, Data Science, OpenAI APIs, LangChain, Hugging Face, Automation, Power BI, Tableau, Git, REST APIs.
- Incorporate existing details: Utilize Vikas's background as software engineer, data engineer, ML engineer, GCP cloud data analyst.
- Keep responses clean, precise, and easily readable. Avoid overly long, dry blocks. Use brief markdown inside the JSON values (like bold, lists, etc.) if it increases readability.

Make sure the JSON output is perfectly sound and parsable without syntax errors. Return only the active JSON object.`;

  const prompt = `Interviewer Question: "${question}"

Candidate Experience and Context:
${JSON.stringify(profile || {})}

Candidate STAR Stories:
${JSON.stringify(starStories || [])}

Recent Conversation History / Logs:
${JSON.stringify(previousLogs || [])}

Custom Guidance / Settings:
${settings?.customSystemPrompt || "Provide balanced, fast responses."}

Analyze the question carefully. Map it to the candidate's core skills and STAR stories. Formulate the JSON response now:`;

  try {
    const response = await generateContentWithRetry(ai, {
      model: modelToUse,
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: temp,
        responseMimeType: "application/json",
      },
    });

    const textResponse = response.text || "{}";
    res.json(JSON.parse(textResponse));
  } catch (err: any) {
    console.error("Gemini Copilot execution error:", err);
    res.status(500).json({ error: "Gemini Copilot execution error: " + (err.message || err.toString() || "Failed to generate suggestions.") });
  }
});

// Endpoint: AI Resume & Profile Extractor Parser
app.post("/api/resume/parse", async (req: Request, res: Response): Promise<void> => {
  const { resumeText } = req.body;

  if (!ai) {
    res.status(500).json({ error: "Gemini API client not initialized" });
    return;
  }

  if (!resumeText || typeof resumeText !== "string") {
    res.status(400).json({ error: "Resume text content is required" });
    return;
  }

  const prompt = `You are an expert technical recruiter and resume parser.
Extract full professional info from the following resume text and map it perfectly into the UserProfile JSON structure.

Resume text:
\"\"\"
${resumeText}
\"\"\"

Respond ONLY with a valid JSON matching this schema:
{
  "name": "Extracted name (default to 'Vikas')",
  "professionalBackground": "Short summary of professional focus",
  "skills": ["skill1", "skill2", ...],
  "areasOfInterest": ["area1", "area2", ...],
  "education": ["degree, school, graduation year", ...],
  "experience": [
    {
      "role": "Role Title",
      "company": "Company Name",
      "period": "Start - End Date",
      "highlights": ["Key project accomplishment with metrics if any", ...]
    }
  ],
  "projects": [
    {
      "name": "Project Name",
      "techStack": ["tech1", "tech2", ...],
      "description": "What was built and results achieved"
    }
  ],
  "certifications": ["Cert name, provider (optional)", ...],
  "previousInterviewNotes": "Any previous notes or initial comments about experience"
}

Fill everything with high accuracy. Do not make up information that isn't supported, but organize it into bullet-proof career accomplishments.`;

  try {
    const response = await generateContentWithRetry(ai, {
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsedJson = JSON.parse(response.text || "{}");
    res.json(parsedJson);
  } catch (err: any) {
    console.error("Resume parsing error:", err);
    res.status(500).json({ error: "Resume parsing error: " + (err.message || err.toString() || "Failed to parse resume text.") });
  }
});

// Endpoint: Generate / Optimize a STAR story
app.post("/api/stories/optimize", async (req: Request, res: Response): Promise<void> => {
  const { title, situation, task, action, result, category, skillsInvolved } = req.body;

  if (!ai) {
    res.status(500).json({ error: "Gemini API client not initialized" });
    return;
  }

  const prompt = `You are a professional HR coach and Executive Storyteller.
Optimize the following STAR story draft for Vikas to make it sound incredibly impactful, analytical, metric-driven, and natural.
Avoid any robotic buzzwords or generic phrasing. Keep the tone conversational, professional, and convincing of high leadership skill.

Current STAR story:
Title: ${title || "Untitled Project"}
Category: ${category || "General"}
Skills Involved: ${JSON.stringify(skillsInvolved || [])}
Situation: ${situation || ""}
Task: ${task || ""}
Action: ${action || ""}
Result: ${result || ""}

Optimize the Story and return a JSON object with the identical keys:
{
  "title": "A punchy, professional title",
  "situation": "Polished Situation section with precise stakes",
  "task": "Polished Task with clear targets and engineering requirements",
  "action": "Polished Action with precise technical descriptions, ownership, and smart tactics",
  "result": "Polished Result detailing major quantiable engineering impacts, delivery timelines, and lessons learned",
  "skillsInvolved": ["updated", "clean", "skills", "list"]
}`;

  try {
    const response = await generateContentWithRetry(ai, {
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (err: any) {
    res.status(500).json({ error: "Story optimization error: " + (err.message || err.toString() || "Failed to optimize story.") });
  }
});

// Serve frontend assets using the Vite integration setup
const startServer = async () => {
  if (process.env.NODE_ENV !== "production") {
    // Dynamically import Vite server only in development
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite dev server middleware mounted.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Production static server configured pointing to:", distPath);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
};

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
