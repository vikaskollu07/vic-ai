import React from "react";
import { UserProfile, StarStory, InterviewSession } from "../types";
import { 
  Award, 
  Briefcase, 
  GraduationCap, 
  Cpu, 
  Layers, 
  CheckCircle, 
  Clock, 
  Sparkles, 
  User, 
  Bookmark,
  BookOpen
} from "lucide-react";

interface DashboardTabProps {
  profile: UserProfile;
  starStories: StarStory[];
  sessionsCount: number;
  logsCount: number;
  onNavigateToTab: (tabId: string) => void;
}

export default function DashboardTab({ 
  profile, 
  starStories, 
  sessionsCount, 
  logsCount, 
  onNavigateToTab 
}: DashboardTabProps) {
  
  return (
    <div className="space-y-6" id="dashboard-tab-container">
      {/* Header Banner Section */}
      <div className="bg-linear-to-r from-slate-900 to-indigo-950 text-white rounded-2xl p-6 md:p-8 shadow-xs relative overflow-hidden" id="dashboard-hero-banner">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-10 -left-10 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
        
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-indigo-500/20 text-indigo-300 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" /> Real-time Copilot Enabled
            </div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight" id="dashboard-welcome-heading">
              Personal Interview Brain & Copilot
            </h1>
            <p className="text-slate-300 leading-relaxed text-sm md:text-base">
              Welcome back, <span className="text-indigo-300 font-semibold">{profile.name}</span>. Your active knowledge base is fully indexed. During live video sessions, this dashboard listens to questions, matches your technical achievements, and highlights personalized STAR stories dynamically.
            </p>
          </div>
          <button 
            id="start-copilot-quick-btn"
            onClick={() => onNavigateToTab("live")}
            className="shrink-0 bg-white hover:bg-slate-50 text-slate-950 font-semibold px-6 py-3 rounded-xl transition duration-150 shadow-md flex items-center gap-2 cursor-pointer text-sm"
          >
            Launch Real-Time Copilot
          </button>
        </div>
      </div>

      {/* Quick Status Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="dashboard-stats-grid">
        <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Skills Brain Index</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{profile.skills.length} Loaded</h3>
          </div>
        </div>

        <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
            <Bookmark className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">STAR Stories</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{starStories.length} Configured</h3>
          </div>
        </div>

        <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Total Sessions</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{sessionsCount} History</h3>
          </div>
        </div>

        <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-lg">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Indexed Logs</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{logsCount} Responses</h3>
          </div>
        </div>
      </div>

      {/* Main Core Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column (2 blocks wide): Brain and Career Highlights */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Executive Overview */}
          <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <User className="w-5 h-5 text-indigo-600" />
              <h2 className="text-lg font-bold text-slate-800">Professional Summary</h2>
            </div>
            <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">
              {profile.professionalBackground}
            </p>
            
            {/* Areas of Interest Tags */}
            <div className="space-y-2 pt-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Core Domains:</span>
              <div className="flex flex-wrap gap-2">
                {profile.areasOfInterest.map((domain, idx) => (
                  <span key={idx} className="bg-slate-50 text-slate-700 text-xs px-2.5 py-1 rounded-md font-medium border border-slate-100">
                    {domain}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Career Experience Milestones */}
          <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Briefcase className="w-5 h-5 text-indigo-600" />
              <h2 className="text-lg font-bold text-slate-800">Job History & Achievements</h2>
            </div>
            
            <div className="space-y-6 pt-2 relative before:absolute before:top-2 before:bottom-2 before:left-[11px] before:w-0.5 before:bg-slate-100">
              {profile.experience.map((exp, idx) => (
                <div key={idx} className="relative pl-7 group">
                  {/* Timeline dot */}
                  <div className="absolute left-1.5 top-1.5 w-2.5 h-2.5 rounded-full bg-indigo-600 ring-4 ring-indigo-50 group-hover:bg-indigo-700 transition" />
                  
                  <div className="space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <h3 className="font-bold text-slate-900 text-sm leading-tight group-hover:text-indigo-600 transition">
                        {exp.role} <span className="text-slate-400 font-normal">at</span> {exp.company}
                      </h3>
                      <span className="text-xs font-medium text-indigo-600 bg-indigo-50/50 px-2 py-0.5 rounded-md self-start sm:self-center">
                        {exp.period}
                      </span>
                    </div>
                    
                    <ul className="space-y-1.5 pl-4 list-disc text-slate-600 text-xs leading-relaxed">
                      {exp.highlights.map((highlight, hIdx) => (
                        <li key={hIdx}>{highlight}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Key Projects */}
          <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Layers className="w-5 h-5 text-indigo-600" />
              <h2 className="text-lg font-bold text-slate-800">Featured Technical Projects</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {profile.projects.map((proj, idx) => (
                <div key={idx} className="border border-slate-100 bg-slate-50/40 hover:bg-slate-50 rounded-xl p-4 transition duration-150 flex flex-col justify-between">
                  <div className="space-y-2">
                    <h3 className="font-bold text-slate-800 text-sm">{proj.name}</h3>
                    <p className="text-slate-600 text-xs leading-relaxed line-clamp-3">
                      {proj.description}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-3">
                    {proj.techStack.map((tech, tIdx) => (
                      <span key={tIdx} className="bg-indigo-50/50 text-indigo-700 text-[10px] font-semibold px-2 py-0.5 rounded-md">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column (1 block wide): Skills Cloud & Certifications */}
        <div className="space-y-6">
          
          {/* Active Skills Brain Index */}
          <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Cpu className="w-5 h-5 text-indigo-600" />
                <h2 className="text-base font-bold text-slate-800">Indexed Skills</h2>
              </div>
              <button 
                id="edit-brain-quick-btn"
                onClick={() => onNavigateToTab("brain")}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
              >
                Modify
              </button>
            </div>
            
            <div className="flex flex-wrap gap-2 pt-2">
              {profile.skills.map((skill, idx) => (
                <span 
                  key={idx} 
                  className="bg-slate-50 hover:bg-indigo-50/50 hover:text-indigo-700 hover:border-indigo-200 text-slate-700 transition duration-150 text-xs px-2.5 py-1.5 rounded-lg border border-slate-100 font-medium cursor-default"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Previous Interview Guidelines */}
          {profile.previousInterviewNotes && (
            <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-5 shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-amber-800">
                <BookOpen className="w-5 h-5" />
                <span className="font-bold text-sm">Vikas's Strategic Prep Guidelines</span>
              </div>
              <p className="text-amber-900 text-xs leading-relaxed whitespace-pre-line">
                {profile.previousInterviewNotes}
              </p>
            </div>
          )}

          {/* Achievements & Certifications */}
          <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Award className="w-5 h-5 text-indigo-600" />
              <h2 className="text-base font-bold text-slate-800">Credentials</h2>
            </div>
            
            <div className="space-y-3 pt-1">
              {profile.certifications.map((cert, idx) => (
                <div key={idx} className="flex gap-2.5 items-start">
                  <CheckCircle className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                  <p className="text-slate-600 text-xs leading-normal font-medium">{cert}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Education timeline */}
          <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <GraduationCap className="w-5 h-5 text-indigo-600" />
              <h2 className="text-base font-bold text-slate-800">Education</h2>
            </div>
            
            <div className="space-y-3 pt-1">
              {profile.education.map((edu, idx) => (
                <p key={idx} className="text-slate-600 text-xs leading-normal">
                  {edu}
                </p>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
