import React, { useState } from "react";
import { TECHNICAL_PREP_TOPICS } from "../defaultData";
import { 
  Search, 
  HelpCircle, 
  BookOpen, 
  Code, 
  Database, 
  Layers, 
  Cpu, 
  BrainCircuit, 
  ChevronRight,
  TrendingUp,
  CpuIcon
} from "lucide-react";

export default function TechnicalPrepTab() {
  const [activeCategoryId, setActiveCategoryId] = useState<string>("java");
  const [searchQuery, setSearchQuery] = useState("");
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});

  const toggleAnswer = (key: string) => {
    setRevealedAnswers(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const getCategoryIcon = (id: string) => {
    switch (id) {
      case "java":
        return <Code className="w-5 h-5 text-red-500" />;
      case "python":
        return <Cpu className="w-5 h-5 text-blue-500" />;
      case "sql":
        return <Database className="w-5 h-5 text-indigo-500" />;
      case "ml":
        return <TrendingUp className="w-5 h-5 text-emerald-500" />;
      case "genai":
        return <BrainCircuit className="w-5 h-5 text-purple-500" />;
      default:
        return <BookOpen className="w-5 h-5 text-slate-500" />;
    }
  };

  // Filter queries
  const allFilteredQuestions = TECHNICAL_PREP_TOPICS.flatMap(topic => 
    topic.questions.map((q, idx) => ({
      categoryId: topic.id,
      categoryName: topic.category,
      index: idx,
      question: q.q,
      answer: q.a,
      key: `${topic.id}-${idx}`
    }))
  ).filter(item => {
    const term = searchQuery.toLowerCase();
    return (
      item.question.toLowerCase().includes(term) ||
      item.answer.toLowerCase().includes(term) ||
      item.categoryName.toLowerCase().includes(term)
    );
  });

  const activeCategory = TECHNICAL_PREP_TOPICS.find(t => t.id === activeCategoryId);

  return (
    <div className="space-y-6" id="technical-prep-tab-panel">
      
      {/* Search and Filters Header */}
      <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-xs flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="space-y-1 self-start">
          <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600" /> Interactive Technical Prep
          </h2>
          <p className="text-slate-500 text-xs">
            Review production concepts, JVM memory tuning guidelines, complex SQL optimizations, transformer calculations, and RAG architectures.
          </p>
        </div>

        {/* Live Search Input */}
        <div className="relative w-full md:w-80">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <Search className="w-4 h-4 text-slate-400" />
          </span>
          <input
            id="tech-prep-search-input"
            type="text"
            placeholder="Search questions or keywords..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs p-2.5 pl-9 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-600 bg-slate-50/50 focus:bg-white"
          />
        </div>
      </div>

      {searchQuery.trim() ? (
        // Results when searching
        <div className="space-y-4" id="tech-prep-search-results">
          <div className="flex justify-between items-center px-1">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Search Results ({allFilteredQuestions.length})
            </span>
            <button 
              id="clear-tech-search-btn"
              onClick={() => setSearchQuery("")}
              className="text-indigo-600 hover:text-indigo-800 text-xs font-semibold"
            >
              Clear Search
            </button>
          </div>

          {allFilteredQuestions.length === 0 ? (
            <div className="bg-white border border-slate-50 rounded-xl p-10 text-center text-slate-400 text-xs">
              No technical concepts found matching "{searchQuery}". Try searching for 'Java', 'SQL', or 'attention'.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {allFilteredQuestions.map((item) => (
                <div key={item.key} className="bg-white border border-slate-100 rounded-xl p-5 shadow-2xs space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-50 pb-2">
                    <span className="bg-slate-100 text-slate-700 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md">
                      {item.categoryName}
                    </span>
                    <button
                      id={`reveal-search-${item.key}`}
                      onClick={() => toggleAnswer(item.key)}
                      className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                    >
                      {revealedAnswers[item.key] ? "Hide Answer" : "Reveal Answer"}
                    </button>
                  </div>

                  <h3 className="font-bold text-slate-900 text-sm">
                    {item.question}
                  </h3>

                  {revealedAnswers[item.key] && (
                    <div className="p-3 bg-slate-50 border-l-2 border-indigo-600 rounded-r-lg text-slate-700 text-xs leading-relaxed whitespace-pre-line">
                      {item.answer}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        // Side-by-side Layout (Default category selector)
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Left Category List Column */}
          <div className="lg:col-span-1 space-y-2">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block px-1">
              Select Focus Domain
            </span>
            
            <div className="space-y-1.5" id="tech-prep-category-list">
              {TECHNICAL_PREP_TOPICS.map((topic) => {
                const isActive = activeCategoryId === topic.id;
                return (
                  <button
                    key={topic.id}
                    id={`tech-cat-btn-${topic.id}`}
                    onClick={() => setActiveCategoryId(topic.id)}
                    className={`w-full text-left p-3 rounded-xl border transition flex items-center justify-between cursor-pointer group ${
                      isActive 
                        ? "bg-slate-900 border-slate-900 text-white shadow-xs" 
                        : "bg-white border-slate-100 hover:border-slate-300 text-slate-700"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className={`p-1.5 rounded-lg ${isActive ? "bg-white/15" : "bg-slate-50"}`}>
                        {getCategoryIcon(topic.id)}
                      </div>
                      <span className="text-xs font-bold">{topic.category}</span>
                    </div>
                    <ChevronRight className={`w-4 h-4 transition ${isActive ? "text-white" : "text-slate-400 group-hover:translate-x-0.5"}`} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Cards Stack Column */}
          <div className="lg:col-span-3 space-y-4">
            {activeCategory && (
              <div className="space-y-4" id="tech-prep-questions-stack">
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="font-extrabold text-slate-800 text-sm">{activeCategory.category} Blueprint</h3>
                    <p className="text-slate-500 text-xs leading-relaxed">{activeCategory.description}</p>
                  </div>
                  <span className="bg-indigo-600/10 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded-md shrink-0">
                    {activeCategory.questions.length} Concepts Linked
                  </span>
                </div>

                <div className="space-y-4">
                  {activeCategory.questions.map((q, idx) => {
                    const itemKey = `${activeCategory.id}-${idx}`;
                    const isRevealed = !!revealedAnswers[itemKey];

                    return (
                      <div key={idx} className="bg-white border border-slate-100 rounded-xl p-5 shadow-2xs space-y-3 relative">
                        <div className="flex items-center justify-between border-b border-slate-50 pb-2">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            Technical Concept #{idx + 1}
                          </span>
                          <button
                            id={`reveal-cat-param-${itemKey}`}
                            onClick={() => toggleAnswer(itemKey)}
                            className="text-xs font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                          >
                            {isRevealed ? "Hide Answer" : "Reveal Answer"}
                          </button>
                        </div>

                        <h4 className="font-bold text-slate-900 text-sm">
                          {q.q}
                        </h4>

                        {isRevealed && (
                          <div className="p-3.5 bg-slate-50 border-l-2 border-indigo-600 rounded-r-lg text-slate-700 text-xs leading-relaxed whitespace-pre-line font-medium animate-fade-in">
                            {q.a}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  );
}
