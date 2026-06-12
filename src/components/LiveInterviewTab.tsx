import React, { useState, useEffect, useRef } from "react";
import { UserProfile, StarStory, CopilotResponse, AppSettings, InterviewSession } from "../types";
import { 
  Mic, 
  MicOff, 
  Cpu, 
  Sparkles, 
  Award, 
  ListTodo, 
  TrendingUp, 
  Flame, 
  Volume2, 
  CheckCircle, 
  AlertCircle, 
  Play, 
  Clock, 
  CornerDownRight, 
  Loader2, 
  Bookmark, 
  CheckCircle2, 
  HelpCircle,
  BookOpen,
  VolumeX,
  Keyboard,
  ArrowRightCircle,
  Maximize2,
  Minimize2,
  Copy,
  Activity,
  Gauge,
  MessageSquareCode,
  UserCheck,
  Timer,
  RefreshCw,
  Info,
  Video,
  ShieldCheck
} from "lucide-react";

interface LiveInterviewTabProps {
  profile: UserProfile;
  starStories: StarStory[];
  settings: AppSettings;
  onSaveSession: (session: InterviewSession) => void;
  previousLogs: any[];
}

export default function LiveInterviewTab({ 
  profile, 
  starStories, 
  settings, 
  onSaveSession,
  previousLogs 
}: LiveInterviewTabProps) {

  // Core recording states
  const [isListening, setIsListening] = useState(false);
  const [transcriptInput, setTranscriptInput] = useState("");
  const [confidenceScore, setConfidenceScore] = useState(98);
  const [speechError, setSpeechError] = useState("");

  const [activeCompany, setActiveCompany] = useState("Google");
  const [activeRole, setActiveRole] = useState("AI Developer / Data Engineer");

  const [isLoading, setIsLoading] = useState(false);
  const [copilotResponse, setCopilotResponse] = useState<CopilotResponse | null>(null);

  // Active answer tab selected in the UI
  const [activeAnswerSubTab, setActiveAnswerSubTab] = useState<"quick" | "detailed" | "star" | "recruiter" | "deep">("quick");

  // Web speech recognition reference
  const recognitionRef = useRef<any>(null);

  // Current session log tracker
  const [sessionLogs, setSessionLogs] = useState<{ id: string; timestamp: string; question: string; response: CopilotResponse }[]>([]);

  // CLUEY & PARROT AI SPECIALIZED FEATURES:
  const [isHudMode, setIsHudMode] = useState(false);
  const [streamMode, setStreamMode] = useState<"interviewer" | "candidate">("interviewer");
  const [candidateSpeech, setCandidateSpeech] = useState("");
  
  // Cluely Advanced Speech & Call simulations
  const [isSimulatedCall, setIsSimulatedCall] = useState(false);
  const [simulationInterviewerName, setSimulationInterviewerName] = useState("Sarah Davies");
  const [simulationInterviewerTitle, setSimulationInterviewerTitle] = useState("Principal ML Bar Raiser @ Google");
  const [simulationSpeakerIsSpeaking, setSimulationSpeakerIsSpeaking] = useState(false);
  const [noiseCancellationPercent, setNoiseCancellationPercent] = useState(94);
  const [ancModeActive, setAncModeActive] = useState(true);
  const [fillerCounts, setFillerCounts] = useState({ like: 0, um: 0, basically: 0, actually: 0, so: 0, you_know: 0 });

  // Analyze filler word frequencies in real time
  useEffect(() => {
    if (!candidateSpeech.trim()) {
      setFillerCounts({ like: 0, um: 0, basically: 0, actually: 0, so: 0, you_know: 0 });
      return;
    }
    const speechLower = candidateSpeech.toLowerCase();
    const wordsArray = speechLower.split(/[\s,.\?!\-_]+/);
    const counts = {
      like: 0,
      um: 0,
      basically: 0,
      actually: 0,
      so: 0,
      you_know: 0
    };
    wordsArray.forEach((w, idx) => {
      if (w === "like") counts.like++;
      if (w === "um" || w === "uh" || w === "ahm") counts.um++;
      if (w === "basically") counts.basically++;
      if (w === "actually") counts.actually++;
      if (w === "so" && (idx === 0 || wordsArray[idx - 1] === "")) counts.so++;
      if (w === "you" && idx < wordsArray.length - 1 && wordsArray[idx + 1] === "know") {
        counts.you_know++;
      }
    });
    setFillerCounts(counts);
  }, [candidateSpeech]);

  // Handle Simulated Interviewer Speech
  const handleSimulateQuestionOutLoud = (questionText: string) => {
    setTranscriptInput(questionText);
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setSimulationSpeakerIsSpeaking(true);
      const utterance = new SpeechSynthesisUtterance(questionText);
      utterance.rate = 1.0;
      utterance.onend = () => {
        setSimulationSpeakerIsSpeaking(false);
        // Automatically fetch copilot responses & set stream mode
        handleQuerySuggestions(questionText);
        setStreamMode("candidate");
      };
      utterance.onerror = () => {
        setSimulationSpeakerIsSpeaking(false);
        handleQuerySuggestions(questionText);
        setStreamMode("candidate");
      };
      window.speechSynthesis.speak(utterance);
    } else {
      handleQuerySuggestions(questionText);
      setStreamMode("candidate");
    }
  };

  // Speech pacing metrics
  const [speechStartTime, setSpeechStartTime] = useState<number | null>(null);
  const [wpm, setWpm] = useState(130);
  const [talkTime, setTalkTime] = useState({ interviewer: 45, candidate: 55 }); // Simulated communication split
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Audio frequency state
  const [vocalFrequencies, setVocalFrequencies] = useState<number[]>([15, 30, 45, 12, 60, 20, 45, 25, 52, 10, 35, 18]);

  // Synchronize stream mode and speech state into refs to avoid React closure stale states inside the WebSpeech API subscription
  const streamModeRef = useRef<"interviewer" | "candidate">("interviewer");
  
  useEffect(() => {
    streamModeRef.current = streamMode;
  }, [streamMode]);

  // Handle bouncing frequencies to simulate VAD active signals
  useEffect(() => {
    if (!isListening) return;
    const voiceSyncTimer = setInterval(() => {
      setVocalFrequencies(prev => prev.map(() => Math.floor(Math.random() * 85) + 12));
    }, 120);
    return () => clearInterval(voiceSyncTimer);
  }, [isListening]);

  // Live candidates words & pacing tracker. Updates whenever the text changes inside candidateSpeech state
  useEffect(() => {
    if (!candidateSpeech.trim()) return;
    const totalWords = candidateSpeech.trim().split(/\s+/).length;
    
    if (!speechStartTime) {
      setSpeechStartTime(Date.now());
      setWpm(125);
    } else {
      const elapsedSeconds = (Date.now() - speechStartTime) / 1000;
      if (elapsedSeconds > 1.5) {
        const calculatedWpm = Math.round((totalWords / elapsedSeconds) * 60);
        // Clean out wild spikes
        if (calculatedWpm > 30 && calculatedWpm < 280) {
          setWpm(calculatedWpm);
        }
      }
    }
  }, [candidateSpeech]);

  // Reset Speech Pace metrics whenever candidate toggles active mode
  const handleToggleStreamMode = (mode: "interviewer" | "candidate") => {
    setStreamMode(mode);
    setSpeechStartTime(null);
    if (mode === "candidate") {
      setCandidateSpeech("");
      setWpm(130);
    }
  };

  // Simulation technical questions for restricted preview environments
  const PRESET_SAMPLE_QUESTIONS = [
    {
      label: "System Design & Scale",
      q: "Vikas, tell me about a time you optimized a highly complex database pipeline on GCP BigQuery when you were getting choked by streaming write write-limits."
    },
    {
      label: "Concurrency & JVM Foundations",
      q: "Explain how you manage multithreading inside Java Spring Boot. What JVM arguments did you tune to fix memory bottlenecks?"
    },
    {
      label: "Generative AI: RAG Pipeline Leakage",
      q: "How do you secure data isolation within vector storage indexes so that role-based standard permissions constraints apply to LangChain retrieves?"
    },
    {
      label: "Behavioral: Delivering under high stakes",
      q: "Tell me about a high-pressure situation where a system broke down in production. What were the negative impacts and how did you resolve them?"
    }
  ];

  // Global hotkeys handler for Alt+M (Toggle Microphone) and Alt+H (Toggle Cluey HUD Overlay style)
  useEffect(() => {
    const handleGlobalHotkeys = (event: KeyboardEvent) => {
      if (event.altKey && event.key.toLowerCase() === "m") {
        event.preventDefault();
        handleToggleListening();
      }
      if (event.altKey && event.key.toLowerCase() === "h") {
        event.preventDefault();
        setIsHudMode(prev => !prev);
      }
    };
    window.addEventListener("keydown", handleGlobalHotkeys);
    return () => window.removeEventListener("keydown", handleGlobalHotkeys);
  }, [isListening]);

  // Initialize Speech Recognition once the tab mounts
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = "en-US";

      rec.onstart = () => {
        setIsListening(true);
        setSpeechError("");
      };

      rec.onresult = (event: any) => {
        let finalTranscript = "";
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
          if (streamModeRef.current === "interviewer") {
            setTranscriptInput(prev => {
              const separator = prev.endsWith(" ") || prev === "" ? "" : " ";
              return prev + separator + finalTranscript;
            });
          } else {
            setCandidateSpeech(prev => {
              const separator = prev.endsWith(" ") || prev === "" ? "" : " ";
              return prev + separator + finalTranscript;
            });
          }
        }
      };

      rec.onerror = (event: any) => {
        console.warn("Speech recognition error:", event.error);
        if (event.error === "not-allowed") {
          setSpeechError("Microphone permission denied inside this window bounds frame. Open in a new tab or use our Simulation presets!");
        } else {
          setSpeechError(`Capture issue: ${event.error}`);
        }
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    } else {
      console.log("Web Speech API not supported in this browser version.");
    }
  }, []);

  const handleToggleListening = () => {
    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
    } else {
      setSpeechError("");
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
        } catch (err) {
          console.error(err);
          // Retry
          recognitionRef.current.stop();
          setTimeout(() => recognitionRef.current.start(), 200);
        }
      } else {
        setSpeechError("Your current browser does not support standard microphone WebSpeech. Use manual simulate parameters below!");
      }
    }
  };

  const handleClearTranscript = () => {
    setTranscriptInput("");
  };

  const speakText = (textToSay: string) => {
    if (!settings.voiceSynthesisEnabled) return;
    try {
      window.speechSynthesis.cancel(); // Stop current
      const utterance = new SpeechSynthesisUtterance(textToSay);
      utterance.rate = settings.voiceSpeedSpeed || 1.0;
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn("Voice speech synthesis not supported in this environment:", e);
    }
  };

  // Dispatch live query recommendations to backend Node server
  const handleQuerySuggestions = async (targetQuestion: string) => {
    if (!targetQuestion.trim()) return;
    setIsLoading(true);
    setCopilotResponse(null);
    setCandidateSpeech(""); // Clear previous speech metrics
    setSpeechStartTime(null);

    try {
      const response = await fetch("/api/copilot/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: targetQuestion,
          profile: profile,
          starStories: starStories,
          previousLogs: sessionLogs,
          settings: settings
        })
      });

      if (!response.ok) {
        throw new Error("Failed to compile Gemini recommendations.");
      }

      const suggestionsData = await response.json();
      if (suggestionsData.error) {
        throw new Error(suggestionsData.error);
      }

      setCopilotResponse(suggestionsData as CopilotResponse);
      
      // Auto-speak the quick summary advise if vocal synths is checked
      if (settings.voiceSynthesisEnabled && suggestionsData.answers?.quick) {
        speakText(suggestionsData.answers.quick);
      }

      // Add to session logs instantly
      const logEntry = {
        id: `log-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString(),
        question: targetQuestion,
        response: suggestionsData as CopilotResponse
      };

      setSessionLogs(prev => [logEntry, ...prev]);

      // Automatically shift microphone decoder into candidate active response tracker mode
      setStreamMode("candidate");

    } catch (err: any) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEndAndSaveSession = () => {
    if (sessionLogs.length === 0) {
      alert("No question logs captured during this interactive run yet. Real elements must be generated first!");
      return;
    }

    const newSession: InterviewSession = {
      id: `session-${Date.now()}`,
      title: `${activeRole} Interview Prep`,
      date: new Date().toLocaleDateString(),
      role: activeRole,
      company: activeCompany,
      logs: sessionLogs
    };

    onSaveSession(newSession);
    alert("Copilot session report synchronized into Interview History database!");
    // Reset local logs
    setSessionLogs([]);
    setCopilotResponse(null);
    setTranscriptInput("");
  };

  const executeCopyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(label);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  // Evaluate candidate pacing rating
  const getPacingFeedback = (currentWpm: number) => {
    if (currentWpm < 105) return { label: "Speaking Slow", color: "text-blue-500", desc: "Speak with more forward energy." };
    if (currentWpm > 155) return { label: "Speaking Fast!", color: "text-amber-500", desc: "Slow down and insert pauses between metrics." };
    return { label: "Perfect Cadence", color: "text-emerald-500", desc: "Highly professional pacing (110 - 150 WPM)." };
  };

  const pacingInfo = getPacingFeedback(wpm);

  // Live pattern keyword search
  const isKeywordMentioned = (keyword: string) => {
    if (!candidateSpeech) return false;
    const term = keyword.toLowerCase().trim();
    const transcript = candidateSpeech.toLowerCase();
    
    // Simple fuzzier match to allow pluralizations or subtle variations
    return transcript.includes(term) || 
           (term.length > 5 && transcript.includes(term.substring(0, term.length - 2)));
  };

  const matchingKeywordsCount = copilotResponse?.keywordsToMention?.filter(isKeywordMentioned).length || 0;
  const totalKeywordsToMention = copilotResponse?.keywordsToMention?.length || 0;

  // --- HUD TELEPROMPTER SCREEN RENDER ---
  if (isHudMode) {
    return (
      <div className="bg-slate-950 text-white rounded-2xl border border-slate-800 p-6 shadow-2xl transition duration-150 space-y-6" id="cluey-teleprompter-hud">
        
        {/* Floating Top Bar Control Panel */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-3.5 h-3.5 rounded-full bg-indigo-500 animate-ping shrink-0" />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-black text-sm tracking-tight text-white uppercase">Cluey HUD Mode Active</h3>
                <span className="bg-indigo-900/60 border border-indigo-700/50 text-indigo-300 text-[9px] font-extrabold px-2 py-0.2 rounded-md uppercase">
                  Teleprompter
                </span>
              </div>
              <p className="text-[10px] text-slate-400">Minimal glass overlay sitting parallel to active web interview feeds.</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Alt hotkeys label */}
            <span className="text-[9px] text-slate-500 font-bold bg-slate-900 border border-slate-800 px-2 py-0.5 rounded-md hidden lg:inline-block">
              Alt + H to exit
            </span>
            
            <button
              id="exit-hud-btn"
              onClick={() => setIsHudMode(false)}
              className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white font-bold text-xs px-3 py-2 rounded-lg transition overflow-hidden flex items-center gap-1.5 cursor-pointer"
            >
              <Minimize2 className="w-3.5 h-3.5" /> Full Workspace View
            </button>
          </div>
        </div>

        {/* Floating audio signal decibels meter */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-900/50 border border-slate-850 p-4 rounded-xl items-center">
          
          {/* Signal Wave */}
          <div className="md:col-span-1 border-r border-slate-800/80 pr-2">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Decibel Level Visualizer</span>
            <div className="flex gap-1 items-end h-8 w-full justify-center">
              {vocalFrequencies.map((val, key) => (
                <span 
                  key={key} 
                  className={`w-1 rounded-full transition-all duration-120 ${isListening ? "bg-emerald-400" : "bg-slate-700"}`} 
                  style={{ height: `${isListening ? val : 12}%` }} 
                />
              ))}
            </div>
          </div>

          {/* Active Stream mode selector */}
          <div className="md:col-span-2 px-1 flex flex-col gap-1.5">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Active Microphone Listener Target</span>
            <div className="grid grid-cols-2 gap-1 bg-slate-950 p-1 rounded-lg border border-slate-850">
              <button
                onClick={() => handleToggleStreamMode("interviewer")}
                className={`py-1.5 px-2 text-[10px] font-extrabold rounded-md transition cursor-pointer text-center flex items-center justify-center gap-1.5 ${
                  streamMode === "interviewer"
                    ? "bg-indigo-600 text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <MessageSquareCode className="w-3 h-3" /> Interviewer Quest
              </button>
              <button
                onClick={() => handleToggleStreamMode("candidate")}
                className={`py-1.5 px-2 text-[10px] font-extrabold rounded-md transition cursor-pointer text-center flex items-center justify-center gap-1.5 ${
                  streamMode === "candidate"
                    ? "bg-emerald-600 text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <UserCheck className="w-3 h-3" /> Vikas Answer Delivery
              </button>
            </div>
          </div>

          {/* Mic Toggle buttons */}
          <div className="md:col-span-1 flex justify-end gap-1">
            <button
              onClick={handleToggleListening}
              className={`w-full py-2.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                isListening
                  ? "bg-red-500 hover:bg-red-600 text-white"
                  : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-600/10"
              }`}
            >
              {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5 animate-pulse" />}
              {isListening ? "Pause Mic" : "Hear Audio"}
            </button>
          </div>
        </div>

        {speechError && (
          <div className="bg-amber-950/60 border border-amber-900/60 p-3 rounded-lg text-amber-200 text-[10px] flex items-center gap-2 font-medium">
            <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
            <span>{speechError}</span>
          </div>
        )}

        {/* Double Column Display */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* HUD Left: Main Teleprompter Content Feed (7 cols) */}
          <div className="lg:col-span-8 space-y-4">
            
            {/* Active Question Context */}
            {copilotResponse && (
              <div className="bg-slate-900 border border-slate-850 p-4 rounded-xl space-y-1">
                <div className="flex items-center gap-2">
                  <span className="bg-indigo-950 text-indigo-400 border border-indigo-900/50 text-[8px] font-bold uppercase tracking-wider px-2 py-0.2 rounded-md">
                    {copilotResponse.category || "General"}
                  </span>
                  <span className="text-[9px] text-slate-500 font-mono">Real-time match: {copilotResponse.confidenceScore || 90}%</span>
                </div>
                <h4 className="text-xs font-bold text-slate-300 italic">
                  "{copilotResponse.question}"
                </h4>
              </div>
            )}

            {/* Answer Display Card */}
            <div className="bg-slate-900 border border-slate-850 rounded-xl overflow-hidden shadow-lg flex flex-col">
              
              {/* Tabs selector */}
              <div className="flex border-b border-slate-850 bg-slate-950/80 p-1.5 gap-1 overflow-x-auto">
                {[
                  { id: "quick", label: "Executive Outline" },
                  { id: "detailed", label: "Metric Bullets" },
                  { id: "star", label: "STAR Story flow" },
                  { id: "deep", label: "System Design Deep-Dive" }
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setActiveAnswerSubTab(t.id as any)}
                    className={`text-[10px] font-bold px-3 py-1.5 rounded-lg transition whitespace-nowrap cursor-pointer ${
                      activeAnswerSubTab === t.id
                        ? "bg-indigo-600 text-white"
                        : "text-slate-400 hover:bg-slate-950 hover:text-slate-200"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* View Content details */}
              <div className="p-5 overflow-y-auto max-h-[380px] space-y-4">
                
                {copilotResponse ? (
                  <div className="font-medium text-slate-200 text-sm leading-relaxed whitespace-pre-line tracking-wide font-sans">
                    {activeAnswerSubTab === "quick" && copilotResponse.answers.quick}
                    {activeAnswerSubTab === "detailed" && copilotResponse.answers.detailed}
                    {activeAnswerSubTab === "star" && copilotResponse.answers.star}
                    {activeAnswerSubTab === "deep" && copilotResponse.answers.deepDive}
                  </div>
                ) : (
                  <div className="text-center py-16 text-slate-500 text-xs space-y-3">
                    <Sparkles className="w-10 h-10 mx-auto text-slate-800 animate-pulse" />
                    <div>
                      <p className="font-extrabold text-slate-400 mb-1">Awaiting active interviewer query...</p>
                      <p className="max-w-md mx-auto text-[10px] text-slate-650">
                        Use the mic stream or simulation triggers on the bottom section. As questions transcribe, Cluey formulations load inside this peripheral vision HUD automatically.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {copilotResponse && (
                <div className="bg-slate-950 px-4 py-2 flex items-center justify-between border-t border-slate-850 text-[10px]">
                  <span className="text-slate-500">Anti-reflective contrast mode</span>
                  <button
                    onClick={() => {
                      const curText = activeAnswerSubTab === "quick" ? copilotResponse.answers.quick :
                                     activeAnswerSubTab === "detailed" ? copilotResponse.answers.detailed :
                                     activeAnswerSubTab === "star" ? copilotResponse.answers.star : copilotResponse.answers.deepDive;
                      executeCopyText(curText, activeAnswerSubTab);
                    }}
                    className="text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    {copiedKey === activeAnswerSubTab ? "Copied!" : "Alt-Copy Answer Text"}
                  </button>
                </div>
              )}
            </div>

            {/* Presets question runner in HUD mode for secure runtimes */}
            {!copilotResponse && (
              <div className="bg-slate-900/30 border border-slate-850 p-4 rounded-xl space-y-3">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Instant Scenario Simulator Presets</span>
                <div className="grid grid-cols-2 gap-2" id="hud-preset-selectors">
                  {PRESET_SAMPLE_QUESTIONS.map((q, qidx) => (
                    <button
                      key={qidx}
                      onClick={() => {
                        setTranscriptInput(q.q);
                        handleQuerySuggestions(q.q);
                      }}
                      className="text-left bg-slate-950 p-2.5 rounded-lg border border-slate-850 hover:bg-slate-900 transition text-[9px] font-semibold text-slate-350 space-y-1 block cursor-pointer group"
                    >
                      <span className="block text-indigo-400 text-[8px] uppercase tracking-wider font-extrabold">
                        {q.label}
                      </span>
                      <p className="line-clamp-2 text-slate-400 group-hover:text-slate-200">{q.q}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* HUD Right: Delivery Feedback & Keyword Checklists (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            
            {/* Live Delivery Pacing Gauge & Word Count */}
            <div className="bg-slate-900 border border-slate-850 p-4 rounded-xl space-y-3">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block flex items-center justify-between">
                <span>Vocal Delivery Metrics</span>
                <span className={`w-2 h-2 rounded-full ${streamMode === "candidate" && isListening ? "bg-emerald-500 animate-ping" : "bg-slate-600"}`} />
              </span>

              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 block">Real-time pacing</span>
                  <span className={`text-xl font-black ${pacingInfo.color}`}>{wpm} WPM</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-500 block">Pacing Score</span>
                  <span className="text-xs font-bold text-slate-300">{pacingInfo.label}</span>
                </div>
              </div>

              {/* Progress Indicator block */}
              <div className="w-full bg-slate-950 h-1 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-300 ${
                    wpm > 155 ? "bg-amber-500" : wpm < 105 ? "bg-blue-500" : "bg-emerald-500"
                  }`}
                  style={{ width: `${Math.min((wpm / 220) * 100, 100)}%` }}
                />
              </div>

              <p className="text-[10px] text-slate-400 leading-normal text-center italic">
                *Advice: {pacingInfo.desc}
              </p>
            </div>

            {/* Live Filler Words Widget (HUD Compact) */}
            <div className="bg-slate-900 border border-slate-850 p-4 rounded-xl space-y-3">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">
                Vic AI HUD Filler Tracker
              </span>
              <div className="flex flex-wrap gap-1.5 justify-center">
                {[
                  { label: "Like", count: fillerCounts.like },
                  { label: "Um/Uh", count: fillerCounts.um },
                  { label: "Basically", count: fillerCounts.basically },
                  { label: "Actually", count: fillerCounts.actually },
                  { label: "You Know", count: fillerCounts.you_know }
                ].map((fItem, idx) => (
                  <span 
                    key={idx} 
                    className={`text-[9px] px-2 py-1 rounded-md font-black border transition ${
                      fItem.count > 0 
                        ? "bg-amber-950/50 border-amber-800 text-amber-300 animate-pulse" 
                        : "bg-slate-950 border-slate-850 text-slate-500"
                    }`}
                  >
                    {fItem.label}: {fItem.count}
                  </span>
                ))}
              </div>
            </div>

            {/* Keyword Spotting Checklist (Vic AI & Parrot exclusive) */}
            <div className="bg-slate-900 border border-slate-850 p-4 rounded-xl space-y-3">
              <div className="flex justify-between items-center pb-2 border-b border-slate-850">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">
                  Keywords Mentions Tracker
                </span>
                {totalKeywordsToMention > 0 && (
                  <span className="bg-emerald-950 text-emerald-400 text-[9px] font-extrabold px-2 py-0.2 rounded-md">
                    {matchingKeywordsCount}/{totalKeywordsToMention} Spoken
                  </span>
                )}
              </div>

              {copilotResponse?.keywordsToMention && copilotResponse.keywordsToMention.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-[10px] text-slate-400 mb-2">Speak these targets. When captured, they auto-check off in green!</p>
                  <div className="grid grid-cols-1 gap-1.5 max-h-[160px] overflow-y-auto">
                    {copilotResponse.keywordsToMention.map((kw, kwidx) => {
                      const spoken = isKeywordMentioned(kw);
                      return (
                        <div 
                          key={kwidx} 
                          className={`flex items-center gap-2 p-2 rounded-lg text-[10px] font-bold border transition ${
                            spoken 
                              ? "bg-emerald-950/40 border-emerald-800 text-emerald-300 font-extrabold" 
                              : "bg-slate-950 border-slate-850 text-slate-400"
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${spoken ? "bg-emerald-400" : "bg-slate-600"}`} />
                          <span className="truncate">{kw}</span>
                          {spoken && <span className="ml-auto text-emerald-400 text-[8px] uppercase font-black shrink-0">✅ Spoken</span>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="text-center py-4 text-slate-600 text-[10px] italic">
                  No active keywords indexed yet. Select scenarios to generate a list.
                </div>
              )}
            </div>

            {/* Spoken transcript feed block */}
            <div className="bg-slate-900 border border-slate-850 p-4 rounded-xl space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Verbal Delivery Pipeline Feed</span>
              <div className="bg-slate-950 max-h-[100px] overflow-y-auto p-2.5 rounded-lg border border-slate-850">
                {candidateSpeech ? (
                  <p className="text-[10px] font-mono leading-relaxed text-slate-300">
                    "{candidateSpeech}"
                  </p>
                ) : (
                  <p className="text-[10px] text-slate-600 italic">
                    Interviewer feedback generated. Please flip stream to Vikas Answer Mode, start speaking to see real-time transcribing check-offs.
                  </p>
                )}
              </div>
            </div>

          </div>

        </div>

      </div>
    );
  }

  // --- STANDARD SPLIT DASHBOARD LAYOUT ---
  return (
    <div className="space-y-6" id="live-interview-tab-panel">
      
      {/* Top Config Dashboard & Teleprompter Switcher */}
      <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        
        <div className="space-y-1 lg:col-span-4">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Operational Active Role</label>
          <input
            id="copilot-role-input"
            type="text"
            value={activeRole}
            onChange={(e) => setActiveRole(e.target.value)}
            className="w-full text-xs font-bold p-2 bg-slate-50 border border-slate-100 rounded-lg focus:ring-1 focus:ring-indigo-600 focus:bg-white"
          />
        </div>
        
        <div className="space-y-1 lg:col-span-3">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Interviewing Company</label>
          <input
            id="copilot-company-input"
            type="text"
            value={activeCompany}
            onChange={(e) => setActiveCompany(e.target.value)}
            className="w-full text-xs font-bold p-2 bg-slate-50 border border-slate-100 rounded-lg focus:ring-1 focus:ring-indigo-600 focus:bg-white"
          />
        </div>

        {/* HUD Switcher & Save actions */}
        <div className="lg:col-span-5 flex flex-wrap gap-2 justify-end self-end pt-1">
          <button
            onClick={() => setIsHudMode(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2.5 rounded-lg flex items-center gap-1.5 transition cursor-pointer shadow-sm shadow-indigo-600/10"
          >
            <Maximize2 className="w-4 h-4" /> Switch Vic AI HUD Overlay
          </button>

          {sessionLogs.length > 0 && (
            <button
              id="save-live-session-btn"
              onClick={handleEndAndSaveSession}
              className="bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs px-4 py-2.5 rounded-lg flex items-center gap-1.5 transition cursor-pointer"
            >
              <CheckCircle className="w-4 h-4 text-emerald-400" /> Save Session ({sessionLogs.length})
            </button>
          )}
        </div>
      </div>

      {speechError && (
        <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl text-amber-900 text-xs flex items-center gap-2 font-medium" id="speech-fail-alert">
          <AlertCircle className="w-5 h-5 shrink-0 text-amber-600" />
          <span>{speechError}</span>
        </div>
      )}

      {/* Main Split Layout: Voice Input (Left) vs AI Brain Suggestion Pane (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Interactive Input, Wave Simulator & presets */}
        <div className="lg:col-span-12 xl:col-span-5 space-y-6">
          
          {/* New Vic AI Feature: Real-Time Virtual Video Call Simulation Workspace */}
          <div className="bg-slate-900 border border-slate-800 text-white rounded-xl p-5 shadow-lg space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <span className="text-xs font-black tracking-wide text-white uppercase flex items-center gap-1.5">
                <Video className="w-4 h-4 text-cyan-300 animate-pulse" /> Virtual Call Simulation Sandbox
              </span>
              <span className={`text-[9px] uppercase font-bold px-2.5 py-0.5 rounded-full ${isSimulatedCall ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-slate-800 text-slate-400 border border-slate-700'}`}>
                {isSimulatedCall ? "Sim Connected" : "Sandbox Idle"}
              </span>
            </div>

            {/* Simulated Live Meeting Zoom-Like Frame */}
            <div className="bg-slate-950 aspect-video rounded-xl border border-slate-800 overflow-hidden relative flex flex-col justify-between p-3" id="simulated-zoom-window">
              {/* Interviewer webcam tile overlay */}
              <div className="absolute inset-0 flex flex-col items-center justify-center p-4 bg-slate-950/90 text-center">
                {simulationSpeakerIsSpeaking ? (
                  <div className="space-y-3">
                    <div className="w-16 h-16 rounded-full bg-cyan-900/40 border border-cyan-400/40 flex items-center justify-center mx-auto animate-ping">
                      <Volume2 className="w-8 h-8 text-cyan-300" />
                    </div>
                    <p className="text-cyan-300 text-xs font-extrabold tracking-wide pulse">Sarah Davies is speaking the question...</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="w-12 h-12 rounded-full bg-slate-850 flex items-center justify-center mx-auto text-cyan-300 font-extrabold text-sm border border-slate-700">
                      SD
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white mb-0.5">{simulationInterviewerName}</p>
                      <p className="text-[10px] text-slate-450">{simulationInterviewerTitle}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Top info badge inside camera frame */}
              <div className="z-10 flex justify-between items-center w-full">
                <span className="bg-slate-900/90 backdrop-blur-xs text-[9px] font-bold px-2 py-0.5 rounded text-slate-350 border border-slate-800 flex items-center gap-1">
                  <span className={`w-1.5 h-1.5 rounded-full ${simulationSpeakerIsSpeaking ? 'bg-cyan-400 animate-pulse' : 'bg-slate-500'}`} />
                  {simulationSpeakerIsSpeaking ? "Stream: Sarah Speaking" : "Stream: Waiting Command"}
                </span>

                {/* ANC badge status */}
                <button 
                  onClick={() => setAncModeActive(!ancModeActive)}
                  className={`backdrop-blur-xs text-[9px] font-bold px-2 py-0.5 rounded border flex items-center gap-1 transition cursor-pointer ${
                    ancModeActive ? 'bg-emerald-950/85 text-emerald-400 border-emerald-800' : 'bg-slate-900/80 text-slate-400 border-slate-800'
                  }`}
                  title="Toggle Real-Time ANC Deep-Filters"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  {ancModeActive ? "ANC Active" : "ANC Bypassed"}
                </button>
              </div>

              {/* Bottom tag inside video feed */}
              <div className="z-10 flex justify-between items-end w-full mt-auto">
                <span className="bg-black/60 backdrop-blur-xs text-[10px] font-semibold px-2 py-0.5 rounded text-slate-300 border border-slate-800">
                  {simulationInterviewerName} (Interview Panelist)
                </span>
                
                {/* Simulated Candidate Selfie Bubble */}
                <div className="w-16 h-12 rounded-lg bg-indigo-950/90 border border-indigo-500/50 overflow-hidden relative hidden sm:flex items-center justify-center text-[10px] font-black text-indigo-300 shadow-xl">
                  <span className="absolute bottom-0 inset-x-0 bg-black/60 text-[8px] font-semibold text-center text-slate-350 py-0.5">Vikas (You)</span>
                  {isListening ? (
                    <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
                  ) : "Selfie"}
                </div>
              </div>
            </div>

            {/* Quick-Play speech interactions */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-slate-450 uppercase tracking-widest block">Instant Mock Drill Triggers (Audio Out-Loud Synthesis)</span>
              <div className="grid grid-cols-1 gap-2">
                <button
                  onClick={() => {
                    setIsSimulatedCall(true);
                    setSimulationInterviewerName("Sarah Davies");
                    setSimulationInterviewerTitle("Principal ML Bar Raiser @ Google");
                    handleSimulateQuestionOutLoud("Vikas, tell me about a time you optimized a highly complex database pipeline on GCP BigQuery when you were getting choked by streaming write write-limits.");
                  }}
                  className="bg-slate-950 hover:bg-slate-850 border border-slate-800 p-2.5 rounded-lg text-left text-xs transition duration-150 flex items-center justify-between group cursor-pointer"
                >
                  <div className="pr-2">
                    <span className="text-cyan-400 font-extrabold text-[9px] uppercase tracking-wider block">GCP BigQuery System Engineering</span>
                    <p className="text-slate-300 line-clamp-1 group-hover:text-white">"Vikas, tell me about optimizing BigQuery streaming pipeline limits..."</p>
                  </div>
                  <Play className="w-3.5 h-3.5 text-cyan-400 shrink-0 ml-1 group-hover:scale-110 transition" />
                </button>

                <button
                  onClick={() => {
                    setIsSimulatedCall(true);
                    setSimulationInterviewerName("Marcus Sterling");
                    setSimulationInterviewerTitle("Lead AI Architect @ Salesforce");
                    handleSimulateQuestionOutLoud("Vikas, how do you manage and govern API costs and rate limiting when building customer analytics dashboards layered on top of external OpenAI or Anthropic SDK endpoints?");
                  }}
                  className="bg-slate-950 hover:bg-slate-850 border border-slate-800 p-2.5 rounded-lg text-left text-xs transition duration-150 flex items-center justify-between group cursor-pointer"
                >
                  <div className="pr-2">
                    <span className="text-cyan-400 font-extrabold text-[9px] uppercase tracking-wider block">Large Language Model Rate Limiting & Cost</span>
                    <p className="text-slate-300 line-clamp-1 group-hover:text-white">"How do you manage API costs when integrating OpenAI endpoints..."</p>
                  </div>
                  <Play className="w-3.5 h-3.5 text-cyan-400 shrink-0 ml-1 group-hover:scale-110 transition" />
                </button>

                <button
                  onClick={() => {
                    setIsSimulatedCall(true);
                    setSimulationInterviewerName("Brenda Alvarez");
                    setSimulationInterviewerTitle("Lead Talent Recruiter");
                    handleSimulateQuestionOutLoud("Vikas, what represents your main professional core differentiator compared to standard full stack or general developers?");
                  }}
                  className="bg-slate-950 hover:bg-slate-850 border border-slate-800 p-2.5 rounded-lg text-left text-xs transition duration-150 flex items-center justify-between group cursor-pointer"
                >
                  <div className="pr-2">
                    <span className="text-cyan-400 font-extrabold text-[9px] uppercase tracking-wider block">Candidate Executive Elevator Pitch</span>
                    <p className="text-slate-300 line-clamp-1 group-hover:text-white">"What represents your main professional differentiator compared to other developers?"</p>
                  </div>
                  <Play className="w-3.5 h-3.5 text-cyan-400 shrink-0 ml-1 group-hover:scale-110 transition" />
                </button>
              </div>
            </div>
          </div>

          {/* Continuous Listener Module */}
          <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-xs space-y-4">
            
            <div className="flex items-center justify-between border-b border-indigo-50 pb-2">
              <span className="text-xs font-bold text-slate-850 flex items-center gap-1.5">
                <Mic className="w-4 h-4 text-indigo-600 animate-pulse" /> Active Audio Parser Dashboard
              </span>
              <div className="flex items-center gap-1">
                <span className={`w-2 h-2 rounded-full ${isListening ? "bg-emerald-500 animate-pulse" : "bg-red-500"}`} />
                <span className="text-[10px] text-slate-400 uppercase tracking-wider font-extrabold">
                  {isListening ? "Listening" : "Paused"}
                </span>
              </div>
            </div>

            {/* Bouncing Rods Waveforms simulation */}
            {isListening && (
              <div className="flex items-center justify-between bg-slate-950 px-4 py-2.5 rounded-xl text-emerald-400 font-mono text-[10px]">
                <div className="flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                  <span>VAD state: Listening verbal feed...</span>
                </div>
                <div className="flex gap-0.5 items-end h-4 w-12 shrink-0">
                  {vocalFrequencies.slice(0, 10).map((rod, ri) => (
                    <span 
                      key={ri} 
                      className="w-1 rounded-sm bg-emerald-400 transition-all duration-150" 
                      style={{ height: `${rod}%` }} 
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Micro Stream Input Switcher */}
            <div className="space-y-1 bg-slate-50 border border-slate-100 p-2.5 rounded-xl">
              <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Stream target:</span>
              <div className="grid grid-cols-2 gap-1 bg-white p-1 rounded-lg border border-slate-150">
                <button
                  onClick={() => handleToggleStreamMode("interviewer")}
                  className={`py-1.5 px-2 text-[10px] font-extrabold rounded-md transition cursor-pointer text-center ${
                    streamMode === "interviewer"
                      ? "bg-slate-900 text-white shadow-xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  🎤 Interviewer Question Mode
                </button>
                <button
                  onClick={() => handleToggleStreamMode("candidate")}
                  className={`py-1.5 px-2 text-[10px] font-extrabold rounded-md transition cursor-pointer text-center ${
                    streamMode === "candidate"
                      ? "bg-slate-900 text-white shadow-xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  👤 Candidate Answer Mode (WPM, Keywords)
                </button>
              </div>
            </div>

            {/* Conditional Transcriber text area inputs */}
            {streamMode === "interviewer" ? (
              <div className="space-y-2">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block" htmlFor="live-transcript-textarea">Interviewer Transcribing feed</label>
                <textarea
                  id="live-transcript-textarea"
                  rows={4}
                  value={transcriptInput}
                  onChange={(e) => setTranscriptInput(e.target.value)}
                  placeholder="Microphone transcribes the interviewer's voice coordinates here... Or write/paste the question manually inside this box."
                  className="w-full text-xs p-3 border border-slate-150 rounded-xl bg-slate-50/50 focus:outline-hidden focus:ring-1 focus:ring-indigo-600 leading-relaxed font-mono"
                />

                <div className="flex justify-between items-center">
                  <div className="flex gap-1.5">
                    <button
                      id="trigger-transcript-toggle-btn"
                      onClick={handleToggleListening}
                      className={`text-xs font-bold px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition ${
                        isListening
                          ? "bg-red-500 hover:bg-red-600 text-white"
                          : "bg-indigo-600 hover:bg-indigo-700 text-white"
                      }`}
                    >
                      {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                      {isListening ? "Mute Microphone" : "Mic Live Ingestion"}
                    </button>

                    <button
                      id="clear-live-trans-btn"
                      onClick={handleClearTranscript}
                      className="text-slate-500 hover:text-slate-800 hover:bg-slate-100 text-xs px-2.5 py-1.5 rounded-lg font-medium"
                    >
                      Clear
                    </button>
                  </div>

                  <button
                    id="submit-transcript-search"
                    disabled={isLoading || !transcriptInput.trim()}
                    onClick={() => handleQuerySuggestions(transcriptInput)}
                    className="bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold px-4 py-2 rounded-lg flex items-center gap-1 cursor-pointer"
                  >
                    {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                    Query Brain Suggestions
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block" htmlFor="candidate-transcript-textarea">Verbal delivery checker</label>
                  <span className="text-[10px] font-extrabold text-indigo-600">Pacing: {wpm} WPM ({pacingInfo.label})</span>
                </div>
                
                <textarea
                  id="candidate-transcript-textarea"
                  rows={4}
                  value={candidateSpeech}
                  onChange={(e) => setCandidateSpeech(e.target.value)}
                  placeholder="Speak your answer. Voice parsing tracks spoken keyword matches and checks off highlighted talking points automatically."
                  className="w-full text-xs p-3 border border-slate-150 rounded-xl bg-slate-50/50 focus:outline-hidden focus:ring-1 focus:ring-indigo-600 leading-relaxed font-mono"
                />

                {/* Animated Vic AI-style Filler Words Tracker badging & Coaching panel */}
                <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">Vic AI Active Filler Words Analysis</span>
                    <span className="text-[9px] bg-indigo-50 text-indigo-700 border border-indigo-100 font-black px-2 py-0.5 rounded-md uppercase">VAD Speech Analytics</span>
                  </div>

                  <div className="grid grid-cols-5 gap-2 text-center" id="vic-ai-filler-badges">
                    {[
                      { key: "like", label: "Like", count: fillerCounts.like },
                      { key: "um", label: "Um/Uh", count: fillerCounts.um },
                      { key: "basically", label: "Basically", count: fillerCounts.basically },
                      { key: "actually", label: "Actually", count: fillerCounts.actually },
                      { key: "you_know", label: "You Know", count: fillerCounts.you_know }
                    ].map((fItem) => (
                      <div key={fItem.key} className={`p-2 rounded-lg border transition ${fItem.count > 0 ? "bg-amber-50 border-amber-300 text-amber-800" : "bg-white border-slate-150 text-slate-400"}`}>
                        <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-450">{fItem.label}</span>
                        <span className="text-sm font-black block mt-0.5">{fItem.count}</span>
                      </div>
                    ))}
                  </div>

                  {/* Dynamic Coaching Advice based on detected fillers */}
                  <div className="text-[11px] leading-relaxed text-slate-600 font-semibold p-3 bg-white border border-slate-150 rounded-lg">
                    {Object.values(fillerCounts).reduce((a: number, b: number): number => a + b, 0) === 0 ? (
                      <p className="text-emerald-700 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                        No vocal filler words detected. Excellent verbal confidence and structural articulation!
                      </p>
                    ) : (
                      <div className="space-y-1 text-slate-650">
                        <span className="text-indigo-700 font-bold block text-[10px] uppercase tracking-wide">Vic AI Real-time Fluency Tip</span>
                        <p>
                          Vikas, you've used <span className="font-extrabold text-slate-800">{Object.values(fillerCounts).reduce((a: number, b: number): number => a + b, 0)} filler words</span>. 
                          {fillerCounts.basically > 0 && " Try replacing 'basically' with a deliberate silence. It gives the interviewer time to digest your architecture!"}
                          {fillerCounts.like > 0 && " Keep 'like' out of technical explanations to sound more authoritative."}
                          {!fillerCounts.basically && !fillerCounts.like && " Pause for 1 second instead of speaking a filler word to increase vocal gravitas."}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <div className="flex gap-1.5">
                    <button
                      onClick={handleToggleListening}
                      className={`text-[11px] font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition ${
                        isListening
                          ? "bg-red-500 hover:bg-red-600 text-white"
                          : "bg-emerald-600 hover:bg-emerald-700 text-white"
                      }`}
                    >
                      {isListening ? <MicOff className="w-3 h-3" /> : <Mic className="w-3 h-3" />}
                      {isListening ? "Pause check" : "Listen Vikas Response"}
                    </button>
                    <button
                      onClick={() => setCandidateSpeech("")}
                      className="text-slate-500 hover:text-slate-850 hover:bg-slate-100 text-[11px] px-2.5 py-1.5 rounded-md font-bold cursor-pointer"
                    >
                      Clear Speech Buffer
                    </button>
                  </div>

                  <span className="text-[10px] text-slate-450 italic">
                    Alt+M toggles Mic
                  </span>
                </div>
              </div>
            )}

          </div>

          {/* Preset question simulator */}
          <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-xs space-y-4">
            <h3 className="font-bold text-xs uppercase text-slate-800 tracking-wider flex items-center gap-1.5 border-b border-indigo-50 pb-2">
              <Keyboard className="w-4 h-4 text-indigo-500" /> Conversational Simulator Presets
            </h3>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              *Microphone permissions blocked or testing offline? Select any standard question preset to instantly run speech models and output responses.
            </p>

            <div className="space-y-2" id="copilot-simulator-presets">
              {PRESET_SAMPLE_QUESTIONS.map((p, idx) => (
                <button
                  key={idx}
                  id={`simulate-preset-btn-${idx}`}
                  onClick={() => {
                    setTranscriptInput(p.q);
                    handleQuerySuggestions(p.q);
                  }}
                  className="w-full text-left font-semibold p-2.5 border border-slate-100 rounded-lg hover:bg-indigo-50/45 text-[10px] leading-snug text-slate-700 group flex justify-between items-center transition cursor-pointer"
                >
                  <span className="line-clamp-2 pr-2">
                    <span className="font-extrabold text-indigo-600 block text-[9px] uppercase tracking-wide">
                      {p.label}
                    </span>
                    {p.q}
                  </span>
                  <ArrowRightCircle className="w-4 h-4 text-slate-300 group-hover:text-indigo-600 shrink-0 transition" />
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Right Suggester Output Column (7 cols) */}
        <div className="lg:col-span-7">
          {isLoading ? (
            <div className="bg-white border border-slate-50 rounded-xl p-16 text-center shadow-xs flex flex-col items-center justify-center space-y-3" id="copilot-loading">
              <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
              <h3 className="font-extrabold text-slate-900 text-sm">Querying Career Brain...</h3>
              <p className="text-slate-400 text-xs max-w-sm">
                Gemini is cross-referencing Vikas's resume, matches system architecture layers, and computes answers. Usually loads under 3 seconds.
              </p>
            </div>
          ) : copilotResponse ? (
            <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-xs space-y-6" id="copilot-active-workspace">
              
              {/* Category & Confidence Index */}
              <div className="flex flex-wrap gap-3 items-center justify-between border-b border-slate-100 pb-4">
                <div className="space-y-1">
                  <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md">
                    {copilotResponse.category || "Behavioral"}
                  </span>
                  <h3 className="text-sm font-black text-slate-900 leading-normal line-clamp-2">
                    "{copilotResponse.question}"
                  </h3>
                </div>

                <div className="flex items-center gap-1.5 bg-indigo-50/50 border border-indigo-100 p-2.5 rounded-xl shrink-0">
                  <Cpu className="w-4 h-4 text-indigo-600" />
                  <div>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block leading-none">Fit Confidence</span>
                    <span className="font-extrabold text-xs text-indigo-700">
                      {copilotResponse.coachFeedback?.confidenceRating || copilotResponse.confidenceScore || 92}% Match
                    </span>
                  </div>
                </div>
              </div>

              {/* Subtabs selection for output versions */}
              <div className="flex flex-wrap border-b border-slate-100 gap-1 pb-1" id="subtab-selectors">
                {[
                  { id: "quick", label: "Executive Answer" },
                  { id: "detailed", label: "Bulleted Key Points" },
                  { id: "star", label: "STAR framework" },
                  { id: "recruiter", label: "Recruiter Pitch" },
                  { id: "deep", label: "Technical Deep-Dive" }
                ].map((sTab) => (
                  <button
                    key={sTab.id}
                    id={`subtab-btn-${sTab.id}`}
                    onClick={() => setActiveAnswerSubTab(sTab.id as any)}
                    className={`text-xs font-semibold px-3 py-2 rounded-lg transition cursor-pointer ${
                      activeAnswerSubTab === sTab.id
                        ? "bg-slate-900 text-white"
                        : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                    }`}
                  >
                    {sTab.label}
                  </button>
                ))}
              </div>

              {/* Active answer output panel */}
              <div className="space-y-1" id="copilot-answer-workspace-panel">
                <div className="p-4 bg-slate-50/50 border border-slate-150 rounded-xl leading-relaxed text-xs text-slate-700 whitespace-pre-line font-medium font-sans relative group">
                  {activeAnswerSubTab === "quick" && copilotResponse.answers.quick}
                  {activeAnswerSubTab === "detailed" && copilotResponse.answers.detailed}
                  {activeAnswerSubTab === "star" && copilotResponse.answers.star}
                  {activeAnswerSubTab === "recruiter" && copilotResponse.answers.recruiter}
                  {activeAnswerSubTab === "deep" && copilotResponse.answers.deepDive}

                  <button
                    onClick={() => {
                      const txt = activeAnswerSubTab === "quick" ? copilotResponse.answers.quick :
                                  activeAnswerSubTab === "detailed" ? copilotResponse.answers.detailed :
                                  activeAnswerSubTab === "star" ? copilotResponse.answers.star :
                                  activeAnswerSubTab === "recruiter" ? copilotResponse.answers.recruiter : copilotResponse.answers.deepDive;
                      executeCopyText(txt, `tab-${activeAnswerSubTab}`);
                    }}
                    className="absolute top-2 right-2 bg-white/80 hover:bg-white text-slate-600 p-1.5 rounded-md border border-slate-200 transition opacity-0 group-hover:opacity-100 flex items-center gap-1 text-[10px] font-bold cursor-pointer"
                  >
                    <Copy className="w-3 h-3" /> {copiedKey === `tab-${activeAnswerSubTab}` ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>

              {/* Live Keywords mention checks HUD inside standard page */}
              {copilotResponse.keywordsToMention && copilotResponse.keywordsToMention.length > 0 && (
                <div className="bg-slate-50 border border-slate-200/60 p-4 rounded-xl space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">Live Speech Keyword Checklist</span>
                    <span className="bg-indigo-50 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded">
                      {matchingKeywordsCount} of {totalKeywordsToMention} Mentioned
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pb-1">
                    {copilotResponse.keywordsToMention.map((kw, idx) => {
                      const checked = isKeywordMentioned(kw);
                      return (
                        <span 
                          key={idx} 
                          className={`text-[10px] px-2 py-0.5 rounded-md font-bold transition flex items-center gap-1 border ${
                            checked 
                              ? "bg-emerald-50 border-emerald-200 text-emerald-700 font-extrabold" 
                              : "bg-white border-slate-200 text-slate-600"
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${checked ? "bg-emerald-500" : "bg-slate-350"}`} />
                          {kw}
                          {checked && <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />}
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Coach interactive suggestions list */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Communication and Missing things */}
                {copilotResponse.coachFeedback?.missingPoints && copilotResponse.coachFeedback.missingPoints.length > 0 && (
                  <div className="bg-amber-50/40 border border-amber-100 rounded-xl p-4 space-y-2">
                    <span className="text-[10px] font-bold text-amber-800 uppercase tracking-widest block">Missing points from answer template</span>
                    <ul className="list-disc pl-4 text-[11px] text-amber-900 space-y-1">
                      {copilotResponse.coachFeedback.missingPoints.map((pt, idx) => (
                        <li key={idx} className="font-semibold">{pt}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Better wording */}
                {copilotResponse.coachFeedback?.betterWording && copilotResponse.coachFeedback.betterWording.length > 0 && (
                  <div className="bg-indigo-50/30 border border-indigo-100 rounded-xl p-4 space-y-2">
                    <span className="text-[10px] font-bold text-indigo-800 uppercase tracking-widest block">Suggested Strong Alternatives:</span>
                    <ul className="list-disc pl-4 text-[11px] text-indigo-900 space-y-1 font-medium">
                      {copilotResponse.coachFeedback.betterWording.map((pt, idx) => (
                        <li key={idx}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Predicted follow up questions stack (Top 5) */}
              {copilotResponse.followUps && copilotResponse.followUps.length > 0 && (
                <div className="space-y-3 pt-2 border-t border-slate-100" id="copilot-follow-ups-block">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Predicted consecutives follow-up drills:</span>
                  
                  <div className="grid grid-cols-1 gap-2.5">
                    {copilotResponse.followUps.map((fu, idx) => (
                      <div key={idx} className="border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition rounded-lg p-3 space-y-1.5 text-xs">
                        <div className="flex justify-between items-start">
                          <h4 className="font-bold text-slate-900 pr-2">
                            {idx + 1}. {fu.question}
                          </h4>
                          <button
                            id={`load-follow-btn-${idx}`}
                            onClick={() => {
                              setTranscriptInput(fu.question);
                              handleQuerySuggestions(fu.question);
                            }}
                            className="bg-white hover:bg-indigo-50 hover:text-indigo-600 text-slate-600 transition text-[10px] px-2 py-0.5 rounded-md font-bold shadow-2xs border border-slate-200 shrink-0 cursor-pointer animate-pulse"
                          >
                            Explore Suggestion
                          </button>
                        </div>
                        <p className="text-slate-600 text-[11px] leading-relaxed">
                          <span className="font-semibold text-indigo-700">Recommended Talking Points:</span> {fu.suggestedAnswer}
                        </p>
                        <div className="flex gap-1 shadow-3xs pt-1">
                          {fu.keywords.map((kw, kIdx) => (
                            <span key={kIdx} className="bg-indigo-50/40 text-indigo-700 text-[9px] font-semibold px-1.5 py-0.2 rounded-md">
                              {kw}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          ) : (
            <div className="bg-white border border-slate-50 rounded-xl p-14 text-center text-slate-400 text-xs shadow-xs space-y-4" id="copilot-idle">
              <Mic className="w-12 h-12 mx-auto text-slate-250 animate-bounce" />
              <div className="space-y-1.5">
                <h3 className="font-extrabold text-slate-800 text-sm">Real-time Copilot Feed Idle</h3>
                <p className="max-w-md mx-auto text-slate-500">
                  Transcribe standard interview questions on the left column, or click simulated scenario buttons to instantly cross-reference Vikas's STAR repositories and review copilot guidance tags.
                </p>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
