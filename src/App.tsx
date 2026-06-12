import React, { useState, useEffect } from "react";
import { UserProfile, StarStory, AppSettings, InterviewSession } from "./types";
import { 
  DEFAULT_PROFILE, 
  DEFAULT_STAR_STORIES, 
  DEFAULT_SETTINGS 
} from "./defaultData";

// Tabs
import DashboardTab from "./components/DashboardTab";
import LiveInterviewTab from "./components/LiveInterviewTab";
import ResumeBrainTab from "./components/ResumeBrainTab";
import StarStoriesTab from "./components/StarStoriesTab";
import TechnicalPrepTab from "./components/TechnicalPrepTab";
import InterviewHistoryTab from "./components/InterviewHistoryTab";
import SettingsTab from "./components/SettingsTab";

// Icons
import { 
  LayoutDashboard, 
  Mic, 
  Database, 
  Bookmark, 
  BookOpen, 
  History, 
  Settings as SettingsIcon,
  Cpu,
  BrainCircuit,
  Sparkles
} from "lucide-react";

export default function App() {
  // Navigation active state
  const [activeTab, setActiveTab] = useState<string>("dashboard");

  // Load and store states using standard localStorage
  const [profile, setProfile] = useState<UserProfile>(() => {
    try {
      const persisted = localStorage.getItem("copilot_profile");
      return persisted ? JSON.parse(persisted) : DEFAULT_PROFILE;
    } catch {
      return DEFAULT_PROFILE;
    }
  });

  const [starStories, setStarStories] = useState<StarStory[]>(() => {
    try {
      const persisted = localStorage.getItem("copilot_stories");
      return persisted ? JSON.parse(persisted) : DEFAULT_STAR_STORIES;
    } catch {
      return DEFAULT_STAR_STORIES;
    }
  });

  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const persisted = localStorage.getItem("copilot_settings");
      return persisted ? JSON.parse(persisted) : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [sessions, setSessions] = useState<InterviewSession[]>(() => {
    try {
      const persisted = localStorage.getItem("copilot_sessions");
      return persisted ? JSON.parse(persisted) : [];
    } catch {
      return [];
    }
  });

  // Watchers for local saves
  useEffect(() => {
    localStorage.setItem("copilot_profile", JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem("copilot_stories", JSON.stringify(starStories));
  }, [starStories]);

  useEffect(() => {
    localStorage.setItem("copilot_settings", JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem("copilot_sessions", JSON.stringify(sessions));
  }, [sessions]);

  // Actions
  const handleSaveSession = (newSession: InterviewSession) => {
    setSessions(prev => [newSession, ...prev]);
  };

  const handleClearHistory = () => {
    setSessions([]);
  };

  const handleResetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
  };

  // Counting total logs historically
  const totalLogsCount = sessions.reduce((acc, s) => acc + s.logs.length, 0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans" id="applet-core-root">
      
      {/* Top Banner Header */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-50 shadow-md" id="applet-header">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600 text-white rounded-xl shadow-lg flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-cyan-300 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-black text-xl tracking-wide text-white">Vic <span className="text-cyan-400">AI</span></span>
                <span className="bg-indigo-505/20 border border-indigo-500/30 text-indigo-300 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">Copilot v1.5</span>
              </div>
              <p className="text-slate-400 text-xs font-medium">Real-Time Automated Interview Teleprompter & Speech Analytics Coach</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Candidate avatar */}
            <div className="flex items-center gap-2.5 border-l border-slate-100 pl-4">
              <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-sm ring-2 ring-indigo-50">
                {profile.name ? profile.name.charAt(0).toUpperCase() : "V"}
              </div>
              <div className="hidden sm:block">
                <span className="font-bold text-xs text-slate-800 block text-right">{profile.name}</span>
                <span className="text-[10px] text-emerald-600 font-semibold block text-right flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" /> Brain Core Online
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Primary Container Wrap */}
      <main className="max-w-7xl mx-auto px-4 md:px-6 py-6 flex-1 w-full flex flex-col md:flex-row gap-6">
        
        {/* Navigation Sidebar/Top Menu (Responsive) */}
        <div className="w-full md:w-64 shrink-0 flex flex-col gap-4">
          <div className="bg-white border border-slate-100 rounded-xl p-3 shadow-3xs">
            <nav className="flex flex-row md:flex-col gap-1 overflow-x-auto md:overflow-x-visible pb-2 md:pb-0" id="main-sidebar-navigation">
              {[
                { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard className="w-4 h-4" /> },
                { id: "live", label: "Live Copilot", icon: <Mic className="w-4 h-4" />, highlight: true },
                { id: "brain", label: "Resume Brain", icon: <Database className="w-4 h-4" /> },
                { id: "star", label: "STAR Stories", icon: <Bookmark className="w-4 h-4" /> },
                { id: "tech", label: "Technical Prep", icon: <BookOpen className="w-4 h-4" /> },
                { id: "history", label: "Session History", icon: <History className="w-4 h-4" /> },
                { id: "settings", label: "Settings", icon: <SettingsIcon className="w-4 h-4" /> }
              ].map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    id={`sidebar-nav-${tab.id}`}
                    onClick={() => setActiveTab(tab.id)}
                    className={`nav-item flex items-center gap-2.5 px-3.5 py-3 rounded-lg text-xs font-bold transition w-full shrink-0 md:shrink-1 cursor-pointer ${
                      isActive
                        ? "bg-slate-900 text-white shadow-xs"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    <span className={isActive ? "text-indigo-400" : "text-slate-400"}>
                      {tab.icon}
                    </span>
                    <span>{tab.label}</span>
                    {tab.highlight && !isActive && (
                      <span className="ml-auto w-2 h-2 rounded-full bg-indigo-600 animate-pulse hidden md:block" />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Quick Active Metrics inside Sidebar */}
          <div className="hidden md:block bg-slate-900 text-white rounded-xl p-4 shadow-3xs space-y-2">
            <div className="flex items-center gap-1 text-[11px] font-bold text-slate-400 tracking-wider uppercase border-b border-slate-800 pb-2">
              <Cpu className="w-3.5 h-3.5" /> Workspace indexing
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-slate-800/40 p-2 rounded-lg">
                <span className="text-[10px] text-slate-400 block leading-none">Skills</span>
                <span className="font-extrabold text-sm">{profile.skills.length}</span>
              </div>
              <div className="bg-slate-800/40 p-2 rounded-lg">
                <span className="text-[10px] text-slate-400 block leading-none">STAR</span>
                <span className="font-extrabold text-sm">{starStories.length}</span>
              </div>
              <div className="bg-slate-800/40 p-2 rounded-lg">
                <span className="text-[10px] text-slate-400 block leading-none">Telemetry</span>
                <span className="font-extrabold text-sm">{sessions.length} runs</span>
              </div>
              <div className="bg-slate-800/40 p-2 rounded-lg">
                <span className="text-[10px] text-slate-400 block leading-none">Logs</span>
                <span className="font-extrabold text-sm">{totalLogsCount} Qs</span>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Display Stage */}
        <div className="flex-1 min-w-0" id="stage-display-workspace">
          {activeTab === "dashboard" && (
            <DashboardTab 
              profile={profile} 
              starStories={starStories}
              sessionsCount={sessions.length}
              logsCount={totalLogsCount}
              onNavigateToTab={setActiveTab}
            />
          )}

          {activeTab === "live" && (
            <LiveInterviewTab 
              profile={profile}
              starStories={starStories}
              settings={settings}
              onSaveSession={handleSaveSession}
              previousLogs={sessions.flatMap(s => s.logs)}
            />
          )}

          {activeTab === "brain" && (
            <ResumeBrainTab 
              profile={profile}
              onChangeProfile={setProfile}
            />
          )}

          {activeTab === "star" && (
            <StarStoriesTab 
              stories={starStories}
              onChangeStories={setStarStories}
            />
          )}

          {activeTab === "tech" && (
            <TechnicalPrepTab />
          )}

          {activeTab === "history" && (
            <InterviewHistoryTab 
              sessions={sessions}
              onClearHistory={handleClearHistory}
              onSelectSession={(sessId) => {
                setActiveTab("history");
              }}
            />
          )}

          {activeTab === "settings" && (
            <SettingsTab 
              settings={settings}
              onChangeSettings={setSettings}
              onResetToDefault={handleResetSettings}
            />
          )}
        </div>

      </main>

      {/* Footer copyright */}
      <footer className="bg-slate-900 border-t border-slate-800 py-4 text-center text-xs text-slate-500 mt-auto">
        <p>© 2026 Vic AI. All rights reserved. Platform licensed to candidate: {profile.name}. Powering instant video interview confidence via Gemini Pro models.</p>
      </footer>
    </div>
  );
}
