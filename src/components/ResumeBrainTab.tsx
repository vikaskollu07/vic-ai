import React, { useState } from "react";
import { UserProfile } from "../types";
import { 
  FileText, 
  Sparkles, 
  Plus, 
  Trash2, 
  CheckCircle, 
  RefreshCcw, 
  Briefcase, 
  PlusCircle, 
  Database,
  Terminal,
  Bookmark
} from "lucide-react";

interface ResumeBrainTabProps {
  profile: UserProfile;
  onChangeProfile: (profile: UserProfile) => void;
}

export default function ResumeBrainTab({ profile, onChangeProfile }: ResumeBrainTabProps) {
  const [pasteText, setPasteText] = useState("");
  const [isParsing, setIsParsing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [activeTab, setActiveTab] = useState<"edit" | "paste">("edit");
  const [newSkillInput, setNewSkillInput] = useState("");

  // Handling AI parser
  const handleAIEngineSync = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pasteText.trim()) {
      setErrorMessage("Please paste some resume text first.");
      return;
    }

    setIsParsing(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const response = await fetch("/api/resume/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeText: pasteText })
      });

      if (!response.ok) {
        throw new Error("Failed to reach resume parse API.");
      }

      const parsedData = await response.json();
      if (parsedData.error) {
        throw new Error(parsedData.error);
      }

      onChangeProfile(parsedData as UserProfile);
      setSuccessMessage("Your Interview Brain has been synchronized with the parsed resume!");
      setActiveTab("edit");
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "An error occurred while parsing. Please check your network or try again.");
    } finally {
      setIsParsing(false);
    }
  };

  // Profile modifications
  const handleBasicChange = (field: keyof UserProfile, value: any) => {
    onChangeProfile({
      ...profile,
      [field]: value
    });
  };

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSkill = newSkillInput.trim();
    if (cleanSkill && !profile.skills.includes(cleanSkill)) {
      onChangeProfile({
        ...profile,
        skills: [...profile.skills, cleanSkill]
      });
      setNewSkillInput("");
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    onChangeProfile({
      ...profile,
      skills: profile.skills.filter(s => s !== skillToRemove)
    });
  };

  // Experience array manipulation
  const handleExperienceChange = (index: number, subfield: string, value: any) => {
    const updatedExp = [...profile.experience];
    updatedExp[index] = {
      ...updatedExp[index],
      [subfield]: value
    };
    onChangeProfile({
      ...profile,
      experience: updatedExp
    });
  };

  const handleAddExperience = () => {
    onChangeProfile({
      ...profile,
      experience: [
        ...profile.experience,
        { role: "New Role", company: "Company Name", period: "2026 - Present", highlights: ["Key accomplishment indicator"] }
      ]
    });
  };

  const handleRemoveExperience = (index: number) => {
    onChangeProfile({
      ...profile,
      experience: profile.experience.filter((_, idx) => idx !== index)
    });
  };

  const handleExperienceBulletChange = (expIdx: number, bulletIdx: number, val: string) => {
    const updatedExp = [...profile.experience];
    const updatedHighlights = [...updatedExp[expIdx].highlights];
    updatedHighlights[bulletIdx] = val;
    updatedExp[expIdx] = {
      ...updatedExp[expIdx],
      highlights: updatedHighlights
    };
    onChangeProfile({
      ...profile,
      experience: updatedExp
    });
  };

  const handleAddExperienceBullet = (expIdx: number) => {
    const updatedExp = [...profile.experience];
    updatedExp[expIdx] = {
      ...updatedExp[expIdx],
      highlights: [...updatedExp[expIdx].highlights, "New performance outcome metric or action taken"]
    };
    onChangeProfile({
      ...profile,
      experience: updatedExp
    });
  };

  const handleRemoveExperienceBullet = (expIdx: number, bulletIdx: number) => {
    const updatedExp = [...profile.experience];
    updatedExp[expIdx] = {
      ...updatedExp[expIdx],
      highlights: updatedExp[expIdx].highlights.filter((_, bIdx) => bIdx !== bulletIdx)
    };
    onChangeProfile({
      ...profile,
      experience: updatedExp
    });
  };

  // Projects array manipulation
  const handleProjectChange = (index: number, key: string, value: any) => {
    const updatedProjects = [...profile.projects];
    updatedProjects[index] = {
      ...updatedProjects[index],
      [key]: value
    };
    onChangeProfile({
      ...profile,
      projects: updatedProjects
    });
  };

  const handleAddProject = () => {
    onChangeProfile({
      ...profile,
      projects: [
        ...profile.projects,
        { name: "New Project Solution", techStack: ["Java", "LangChain"], description: "Briefly explain structural goals and delivered impacts." }
      ]
    });
  };

  const handleRemoveProject = (index: number) => {
    onChangeProfile({
      ...profile,
      projects: profile.projects.filter((_, idx) => idx !== index)
    });
  };

  return (
    <div className="space-y-6" id="resume-brain-tab-panel">
      
      {/* Top Description Panel */}
      <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-xs flex flex-col md:flex-row gap-5 items-start md:items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Database className="w-5 h-5 text-indigo-600" /> Personal Interview Brain
          </h2>
          <p className="text-slate-500 text-xs leading-relaxed max-w-2xl">
            This workspace parses and configures your core experiences, skills, and background. During live operations, this is the context used by Gemini to prepare matching technical answers and behavioral advice.
          </p>
        </div>
        
        {/* Toggle between Edit Schema and Raw Paste */}
        <div className="flex border border-slate-100 bg-slate-50 p-1 rounded-xl w-full md:w-auto self-stretch md:self-auto">
          <button
            id="brain-toggle-edit-view"
            type="button"
            onClick={() => setActiveTab("edit")}
            className={`flex-1 md:flex-none text-xs font-semibold px-4 py-2 rounded-lg transition-all ${
              activeTab === "edit"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Structure Form
          </button>
          <button
            id="brain-toggle-ai-view"
            type="button"
            onClick={() => setActiveTab("paste")}
            className={`flex-1 md:flex-none text-xs font-semibold px-4 py-2 rounded-lg transition-all ${
              activeTab === "paste"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            AI Resume Syncer
          </button>
        </div>
      </div>

      {/* Messages */}
      {errorMessage && (
        <div className="bg-red-50 border border-red-100 text-red-700 text-xs font-medium p-4 rounded-xl relative" role="alert" id="brain-error-alert">
          {errorMessage}
        </div>
      )}
      
      {successMessage && (
        <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs font-medium p-4 rounded-xl relative" role="alert" id="brain-success-alert">
          {successMessage}
        </div>
      )}

      {/* Tabs panels */}
      {activeTab === "paste" ? (
        <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-xs space-y-5" id="brain-tab-paste-panel">
          <div className="space-y-1">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-indigo-500" /> Raw Resume / Profile Synchronization
            </h3>
            <p className="text-slate-500 text-xs leading-relaxed">
              Paste your standard resume plain text, a detailed CV draft, previous interview notes, or text representation of your LinkedIn profile. Our Gemini parser will extract skills, education history, company roles, and projects to rebuild your interactive interview profile instantly.
            </p>
          </div>

          <form onSubmit={handleAIEngineSync} className="space-y-4">
            <textarea
              id="resume-raw-textarea"
              rows={12}
              required
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder="Paste raw CV, resume text, experience highlights, or portfolio content here..."
              className="w-full text-xs font-mono p-4 border border-slate-100 bg-slate-50 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-600 focus:bg-white resize-y"
            />
            
            <button
              id="submit-ai-resume-sync-btn"
              type="submit"
              disabled={isParsing}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-5 py-3 rounded-lg shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:bg-indigo-400 cursor-pointer"
            >
              {isParsing ? (
                <>
                  <RefreshCcw className="w-4 h-4 animate-spin" /> Synchronizing Profile...
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4" /> Extract & Load into Brain
                </>
              )}
            </button>
          </form>
        </div>
      ) : (
        <div className="space-y-6" id="brain-tab-edit-panel">
          
          {/* Section: Basic Settings */}
          <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-800 text-sm border-b border-indigo-50 pb-2">Candidate Basics</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider" htmlFor="brain-name-input">Full Name</label>
                <input
                  id="brain-name-input"
                  type="text"
                  value={profile.name}
                  onChange={(e) => handleBasicChange("name", e.target.value)}
                  className="w-full text-xs font-medium p-2.5 bg-slate-50 border border-slate-100 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-600 focus:bg-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider" htmlFor="brain-background-text">Executive Backdrop</label>
                <input
                  id="brain-background-text"
                  type="text"
                  value={profile.professionalBackground}
                  onChange={(e) => handleBasicChange("professionalBackground", e.target.value)}
                  className="w-full text-xs font-medium p-2.5 bg-slate-50 border border-slate-100 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-600 focus:bg-white"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider" htmlFor="brain-notes-textarea">Previous Interview Notes & Focus Topics</label>
              <textarea
                id="brain-notes-textarea"
                rows={3}
                value={profile.previousInterviewNotes}
                onChange={(e) => handleBasicChange("previousInterviewNotes", e.target.value)}
                placeholder="Specific bullet guidelines or topics you want to prioritize globally..."
                className="w-full text-xs font-medium p-2.5 bg-slate-50 border border-slate-100 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-600 focus:bg-white"
              />
            </div>
          </div>

          {/* Section: Brain Skills Cloud */}
          <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-800 text-sm border-b border-indigo-50 pb-2 flex items-center gap-2">
              Indexed Core Skills ({profile.skills.length})
            </h3>
            
            {/* Tag block */}
            <div className="flex flex-wrap gap-2 p-3 bg-slate-50/50 border border-slate-100 rounded-xl min-h-12">
              {profile.skills.map((skill, index) => (
                <span 
                  key={index} 
                  className="inline-flex items-center gap-1.5 bg-white border border-slate-100 text-slate-800 text-xs px-2.5 py-1.5 rounded-lg hover:border-red-200 hover:text-red-600 hover:bg-neutral-50 cursor-pointer shadow-2xs group transition duration-150"
                  onClick={() => handleRemoveSkill(skill)}
                >
                  {skill}
                  <Trash2 className="w-3 h-3 text-slate-400 group-hover:text-red-500 scale-90" />
                </span>
              ))}
            </div>

            {/* Form to append skill */}
            <form onSubmit={handleAddSkill} className="flex gap-2 max-w-md pt-1">
              <input
                id="add-skill-raw-input"
                type="text"
                placeholder="Type a new skill (e.g. Scikit-Learn, FastAPI)..."
                value={newSkillInput}
                onChange={(e) => setNewSkillInput(e.target.value)}
                className="flex-1 text-xs font-medium p-2.5 bg-slate-50 border border-slate-100 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-600 focus:bg-white"
              />
              <button
                id="add-skill-btn"
                type="submit"
                className="bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs px-4 py-2.5 rounded-lg flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add Skill
              </button>
            </form>
          </div>

          {/* Section: Career Experience Forms */}
          <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-indigo-50 pb-2">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                <Briefcase className="w-4 h-4 text-indigo-500" /> Career Milestones & Accomplishments ({profile.experience.length})
              </h3>
              <button
                id="add-experience-node-btn"
                onClick={handleAddExperience}
                className="text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1"
              >
                <PlusCircle className="w-4 h-4" /> Add Experience Node
              </button>
            </div>

            <div className="space-y-6 pt-2">
              {profile.experience.map((exp, expIdx) => (
                <div key={expIdx} className="border border-slate-100 rounded-xl p-5 bg-slate-50/20 relative space-y-4">
                  <button
                    id={`remove-experience-node-${expIdx}`}
                    onClick={() => handleRemoveExperience(expIdx)}
                    title="Remove this experience block"
                    className="absolute top-4 right-4 text-slate-400 hover:text-red-600 p-1.5 hover:bg-red-50 rounded-lg scale-90 transition"
                  >
                    <Trash2 className="w-4.5 h-4.5" />
                  </button>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Role Title</label>
                      <input
                        type="text"
                        value={exp.role}
                        onChange={(e) => handleExperienceChange(expIdx, "role", e.target.value)}
                        className="w-full text-xs font-semibold p-2 bg-white border border-slate-100 rounded-lg"
                      />
                    </div>
                    
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Company</label>
                      <input
                        type="text"
                        value={exp.company}
                        onChange={(e) => handleExperienceChange(expIdx, "company", e.target.value)}
                        className="w-full text-xs font-semibold p-2 bg-white border border-slate-100 rounded-lg"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Period</label>
                      <input
                        type="text"
                        value={exp.period}
                        onChange={(e) => handleExperienceChange(expIdx, "period", e.target.value)}
                        className="w-full text-xs font-semibold p-2 bg-white border border-slate-100 rounded-lg"
                      />
                    </div>
                  </div>

                  {/* Bullet points mapping */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Highlights & Metrics Achievements</span>
                      <button
                        id={`add-experience-bullet-btn-${expIdx}`}
                        onClick={() => handleAddExperienceBullet(expIdx)}
                        className="text-indigo-600 hover:text-indigo-800 text-xs font-bold flex items-center gap-0.5"
                      >
                        <Plus className="w-3 h-3" /> Add Highlight
                      </button>
                    </div>

                    <div className="space-y-2">
                      {exp.highlights.map((bullet, bulletIdx) => (
                        <div key={bulletIdx} className="flex gap-2 items-center">
                          <input
                            type="text"
                            value={bullet}
                            onChange={(e) => handleExperienceBulletChange(expIdx, bulletIdx, e.target.value)}
                            className="flex-1 text-xs p-2 bg-white border border-slate-100 rounded-lg"
                            placeholder="State action words combined with measurable metrics..."
                          />
                          <button
                            id={`remove-experience-bullet-${expIdx}-${bulletIdx}`}
                            onClick={() => handleRemoveExperienceBullet(expIdx, bulletIdx)}
                            className="text-slate-400 hover:text-red-500 hover:bg-neutral-100 p-1.5 rounded-lg shrink-0 transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section: Client Projects Form */}
          <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-indigo-50 pb-2">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-indigo-500" /> Featured Projects ({profile.projects.length})
              </h3>
              <button
                id="add-project-node-btn"
                onClick={handleAddProject}
                className="text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1"
              >
                <PlusCircle className="w-4 h-4" /> Add Project
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {profile.projects.map((proj, projIdx) => (
                <div key={projIdx} className="border border-slate-100 rounded-xl p-5 bg-slate-50/20 relative space-y-3">
                  <button
                    id={`remove-project-node-${projIdx}`}
                    onClick={() => handleRemoveProject(projIdx)}
                    title="Remove this project"
                    className="absolute top-4 right-4 text-slate-400 hover:text-red-600 p-1.5 hover:bg-red-50 rounded-lg scale-90 transition"
                  >
                    <Trash2 className="w-4.5 h-4.5" />
                  </button>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Project Name</label>
                    <input
                      type="text"
                      value={proj.name}
                      onChange={(e) => handleProjectChange(projIdx, "name", e.target.value)}
                      className="w-full text-xs font-semibold p-2 bg-white border border-slate-100 rounded-lg"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tech Stack (comma separated)</label>
                    <input
                      type="text"
                      value={proj.techStack.join(", ")}
                      onChange={(e) => handleProjectChange(projIdx, "techStack", e.target.value.split(",").map(s => s.trim()))}
                      className="w-full text-xs font-semibold p-2 bg-white border border-slate-100 rounded-lg"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Description</label>
                    <textarea
                      rows={3}
                      value={proj.description}
                      onChange={(e) => handleProjectChange(projIdx, "description", e.target.value)}
                      className="w-full text-xs p-2 bg-white border border-slate-100 rounded-lg leading-relaxed"
                      placeholder="Goal, actions, optimization results achieved..."
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
