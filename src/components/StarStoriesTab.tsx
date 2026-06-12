import React, { useState } from "react";
import { StarStory } from "../types";
import { 
  Plus, 
  Trash2, 
  Sparkles, 
  Edit, 
  Check, 
  X, 
  Info, 
  Smile, 
  ChevronRight, 
  Briefcase, 
  Code
} from "lucide-react";

interface StarStoriesTabProps {
  stories: StarStory[];
  onChangeStories: (stories: StarStory[]) => void;
}

export default function StarStoriesTab({ stories, onChangeStories }: StarStoriesTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Form draft state
  const [draftTitle, setDraftTitle] = useState("");
  const [draftCategory, setDraftCategory] = useState<StarStory["category"]>("Technical");
  const [draftSituation, setDraftSituation] = useState("");
  const [draftTask, setDraftTask] = useState("");
  const [draftAction, setDraftAction] = useState("");
  const [draftResult, setDraftResult] = useState("");
  const [draftSkills, setDraftSkills] = useState("");

  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizeMessage, setOptimizeMessage] = useState("");

  const handleStartAdd = () => {
    const newId = `star-${Date.now()}`;
    setEditingId(newId);
    setDraftTitle("Optimizing Kubernetes Pod Density");
    setDraftCategory("Technical");
    setDraftSituation("Our microservices cluster on GCP was experiencing high pod memory limits resulting in random OOM errors during batch tasks.");
    setDraftTask("I had to diagnose memory bottlenecks and resize namespaces limits without disrupting live orders.");
    setDraftAction("I analyzed JVM telemetry and built an automated scaling policy inside GKE based on memory pressure. I also tuned the GC arguments in our Java containers.");
    setDraftResult("This eliminated OOM failures completely, saved 15% CPU load, and optimized pod memory footprint by 25%.");
    setDraftSkills("Java, GCP, SQL, REST APIs");
    setOptimizeMessage("");
  };

  const handleStartEdit = (story: StarStory) => {
    setEditingId(story.id);
    setDraftTitle(story.title);
    setDraftCategory(story.category);
    setDraftSituation(story.situation);
    setDraftTask(story.task);
    setDraftAction(story.action);
    setDraftResult(story.result);
    setDraftSkills(story.skillsInvolved.join(", "));
    setOptimizeMessage("");
  };

  const handleDelete = (id: string) => {
    onChangeStories(stories.filter(s => s.id !== id));
    if (editingId === id) setEditingId(null);
  };

  const handleCancel = () => {
    setEditingId(null);
  };

  const handleSave = () => {
    if (!draftTitle.trim()) return;

    const parsedSkills = draftSkills
      .split(",")
      .map(s => s.trim())
      .filter(s => s.length > 0);

    const updatedStory: StarStory = {
      id: editingId || `star-${Date.now()}`,
      title: draftTitle,
      category: draftCategory,
      situation: draftSituation,
      task: draftTask,
      action: draftAction,
      result: draftResult,
      skillsInvolved: parsedSkills
    };

    const exists = stories.some(s => s.id === editingId);
    if (exists) {
      onChangeStories(stories.map(s => s.id === editingId ? updatedStory : s));
    } else {
      onChangeStories([...stories, updatedStory]);
    }
    setEditingId(null);
  };

  const handleAIOptimize = async () => {
    setIsOptimizing(true);
    setOptimizeMessage("");
    try {
      const response = await fetch("/api/stories/optimize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: draftTitle,
          category: draftCategory,
          situation: draftSituation,
          task: draftTask,
          action: draftAction,
          result: draftResult,
          skillsInvolved: draftSkills.split(",").map(s => s.trim()).filter(Boolean)
        })
      });

      if (!response.ok) {
        throw new Error("Story optimization failed.");
      }

      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }

      setDraftTitle(data.title || draftTitle);
      setDraftSituation(data.situation || draftSituation);
      setDraftTask(data.task || draftTask);
      setDraftAction(data.action || draftAction);
      setDraftResult(data.result || draftResult);
      if (data.skillsInvolved) {
        setDraftSkills(data.skillsInvolved.join(", "));
      }
      setOptimizeMessage("Story successfully optimized with executive metrics using Gemini AI!");
    } catch (err: any) {
      console.error(err);
      setOptimizeMessage("Optimization failed. Reverting to manual draft.");
    } finally {
      setIsOptimizing(false);
    }
  };

  return (
    <div className="space-y-6" id="star-stories-tab-container">
      {/* Intro info bar */}
      <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-xs flex flex-col md:flex-row gap-5 items-start md:items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-600" /> STAR Storyboard Engine
          </h2>
          <p className="text-slate-500 text-xs leading-relaxed max-w-2xl">
            The STAR formula (**Situation, Task, Action, Result**) is the gold standard for behavioral interviews. Document your best wins below, and use the professional AI editor to polish achievements into metric-driven outcomes.
          </p>
        </div>
        
        {!editingId && (
          <button
            id="add-star-story-btn"
            onClick={handleStartAdd}
            className="shrink-0 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-4 py-2.5 rounded-lg flex items-center gap-1 cursor-pointer transition"
          >
            <Plus className="w-4 h-4" /> Code New STAR Story
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left/Main Column: Editing Form or List */}
        <div className="lg:col-span-2 space-y-4">
          
          {editingId ? (
            <div className="bg-white border border-indigo-100 rounded-xl p-6 shadow-sm space-y-4 relative" id="star-editor-panel">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <span className="text-sm font-bold text-slate-800">Drafting Story & Metrics</span>
                <div className="flex gap-2">
                  <button
                    id="ai-optimize-story-btn"
                    onClick={handleAIOptimize}
                    disabled={isOptimizing}
                    className="bg-emerald-50 text-emerald-700 hover:bg-emerald-100 disabled:opacity-55 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> {isOptimizing ? "Optimizing..." : "Gemini Optimize"}
                  </button>
                  <button
                    id="cancel-story-edit-btn"
                    onClick={handleCancel}
                    className="text-slate-400 hover:bg-slate-100 p-1.5 rounded-lg transition"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {optimizeMessage && (
                <div className="p-3 bg-emerald-50 text-emerald-800 text-xs font-medium border border-emerald-100 rounded-lg">
                  {optimizeMessage}
                </div>
              )}

              <div className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="md:col-span-2 space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Story Title</label>
                    <input
                      id="star-title-input"
                      type="text"
                      value={draftTitle}
                      onChange={(e) => setDraftTitle(e.target.value)}
                      placeholder="e.g. Scaling Kafka consumer throughput"
                      className="w-full text-xs font-semibold p-2.5 bg-slate-50 border border-slate-100 rounded-lg"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Core Category</label>
                    <select
                      id="star-category-select"
                      value={draftCategory}
                      onChange={(e) => setDraftCategory(e.target.value as any)}
                      className="w-full text-xs font-semibold p-2.5 bg-slate-50 border border-slate-100 rounded-lg"
                    >
                      <option value="Technical">Technical</option>
                      <option value="Behavioral">Behavioral</option>
                      <option value="Leadership">Leadership</option>
                      <option value="Problem Solving">Problem Solving</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider block">Situation (The Context & Stakes)</label>
                  <textarea
                    id="star-situation-textarea"
                    rows={2}
                    value={draftSituation}
                    onChange={(e) => setDraftSituation(e.target.value)}
                    placeholder="Describe the initial environment, problem, and negative impacts..."
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-100 rounded-lg"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider block">Task (The Objectives & Targets)</label>
                  <textarea
                    id="star-task-textarea"
                    rows={2}
                    value={draftTask}
                    onChange={(e) => setDraftTask(e.target.value)}
                    placeholder="What specific tasks, milestones, or deadlines was Vikas personally loaded with?"
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-100 rounded-lg"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider block">Action (Vikas's Technical Contributions)</label>
                  <textarea
                    id="star-action-textarea"
                    rows={3}
                    value={draftAction}
                    onChange={(e) => setDraftAction(e.target.value)}
                    placeholder="Describe the specialized algorithms, configurations, components, and tools Vikas integrated..."
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-100 rounded-lg"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider block">Result (Business & Operational Metric Outcomes)</label>
                  <textarea
                    id="star-result-textarea"
                    rows={2}
                    value={draftResult}
                    onChange={(e) => setDraftResult(e.target.value)}
                    placeholder="Measurable efficiency savings, transaction counts, load improvements, cost savings..."
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-100 rounded-lg"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Skills Involved (comma separated)</label>
                  <input
                    id="star-skills-input"
                    type="text"
                    value={draftSkills}
                    onChange={(e) => setDraftSkills(e.target.value)}
                    placeholder="Java, GCP, OpenAI APIs, Spring"
                    className="w-full text-xs font-semibold p-2.5 bg-slate-50 border border-slate-100 rounded-lg"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  id="cancel-story-edit-btn-footer"
                  onClick={handleCancel}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  id="save-story-btn"
                  onClick={handleSave}
                  className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer"
                >
                  Save Story
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4" id="star-stories-list">
              {stories.length === 0 ? (
                <div className="bg-white border border-slate-50 rounded-xl p-10 text-center space-y-3" id="no-star-stories">
                  <p className="text-slate-400 text-xs">No customized STAR stories found yet.</p>
                  <button
                    onClick={handleStartAdd}
                    className="bg-slate-900 hover:bg-slate-800 text-white text-xs px-3.5 py-2 rounded-lg font-semibold cursor-pointer"
                  >
                    Bootstrap First Story
                  </button>
                </div>
              ) : (
                stories.map((story) => (
                  <div key={story.id} className="bg-white border border-slate-100 hover:border-slate-200 rounded-xl p-6 shadow-2xs space-y-4 transition group">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1.5">
                        <span className="bg-indigo-50 text-indigo-700 border border-indigo-100 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md">
                          {story.category}
                        </span>
                        <h3 className="font-extrabold text-slate-900 text-base leading-snug">
                          {story.title}
                        </h3>
                      </div>
                      
                      <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-all duration-150">
                        <button
                          id={`edit-story-btn-${story.id}`}
                          onClick={() => handleStartEdit(story)}
                          className="hover:bg-slate-50 text-slate-500 hover:text-indigo-600 p-1.5 rounded-lg border border-slate-100 transition"
                          title="Edit STAR story"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          id={`delete-story-btn-${story.id}`}
                          onClick={() => handleDelete(story.id)}
                          className="hover:bg-red-50 text-slate-500 hover:text-red-600 p-1.5 rounded-lg border border-slate-100 transition"
                          title="Delete STAR story"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* STAR Layout Structure */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-slate-50/50 rounded-xl border border-slate-100 text-xs leading-relaxed">
                      <div>
                        <span className="font-bold text-indigo-700 uppercase tracking-widest text-[9px] block mb-1">Situation</span>
                        <p className="text-slate-600">{story.situation}</p>
                      </div>
                      <div>
                        <span className="font-bold text-indigo-700 uppercase tracking-widest text-[9px] block mb-1">Task</span>
                        <p className="text-slate-600">{story.task}</p>
                      </div>
                      <div>
                        <span className="font-bold text-indigo-700 uppercase tracking-widest text-[9px] block mb-1">Action</span>
                        <p className="text-slate-600 font-medium">{story.action}</p>
                      </div>
                      <div>
                        <span className="font-bold text-indigo-700 uppercase tracking-widest text-[9px] block mb-1">Result</span>
                        <p className="text-slate-800 font-semibold">{story.result}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5 items-center pt-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mr-1">Linked Skills:</span>
                      {story.skillsInvolved.map((skill, idx) => (
                        <span key={idx} className="bg-slate-100 text-slate-700 text-[10px] px-2 py-0.5 rounded-md font-medium">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

        </div>

        {/* Right Info Column */}
        <div className="space-y-4">
          <div className="bg-linear-to-b from-indigo-950 to-slate-900 text-white rounded-xl p-5 shadow-xs space-y-4">
            <h3 className="font-bold text-sm tracking-tight flex items-center gap-1.5">
              <Info className="w-4 h-4 text-indigo-300" /> STAR Formula Guidelines
            </h3>
            
            <div className="space-y-4 text-xs leading-relaxed text-slate-300">
              <div className="space-y-1">
                <span className="font-bold text-indigo-300">1. Situation (10%)</span>
                <p>Provide a high-level background of your work. What was the exact system bottleneck, business crisis, or service failure?</p>
              </div>
              <div className="space-y-1">
                <span className="font-bold text-indigo-300">2. Task (15%)</span>
                <p>Define what was expected. State metrics targets (e.g. 'speedup ingestion by 2x', 'remove memory bleed').</p>
              </div>
              <div className="space-y-1">
                <span className="font-bold text-indigo-300">3. Action (55%)</span>
                <p>Explain the architecture. Focus heavily on YOUR decisions, code snippets, thread tuning, or database queries.</p>
              </div>
              <div className="space-y-1">
                <span className="font-bold text-indigo-300">4. Result (20%)</span>
                <p>Quantify your delivery. State measurable scale metrics, infrastructure cost cuts, and team velocity speedups.</p>
              </div>
            </div>
          </div>

          <div className="bg-amber-50/60 border border-amber-100 rounded-xl p-5 shadow-2xs space-y-3 text-xs leading-relaxed text-amber-900">
            <h4 className="font-bold flex items-center gap-1">
              <Smile className="w-4 h-4 text-amber-700" /> HR Delivery Tip
            </h4>
            <p>
              When explaining actions, avoid saying 'We did this' repeatedly. Recruiters want to evaluate **your** personal technical ownership. Speak with authority using "I chose to...", "My design optimized...", "I identified..."
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
