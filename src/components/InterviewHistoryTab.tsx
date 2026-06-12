import React, { useState } from "react";
import { InterviewSession, CopilotResponse } from "../types";
import { 
  History, 
  Trash2, 
  CheckCircle, 
  ChevronRight, 
  Clock, 
  BarChart, 
  Settings, 
  Calendar, 
  MapPin, 
  CornerDownRight, 
  ExternalLink,
  ChevronDown,
  User,
  HeartCrack,
  CheckCircle2
} from "lucide-react";

interface InterviewHistoryTabProps {
  sessions: InterviewSession[];
  onClearHistory: () => void;
  onSelectSession: (id: string) => void;
}

export default function InterviewHistoryTab({ 
  sessions, 
  onClearHistory, 
  onSelectSession 
}: InterviewHistoryTabProps) {
  
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [selectedLogId, setSelectedLogId] = useState<string | null>(null);

  // Stats calculation
  const totalLogsCount = sessions.reduce((acc, curr) => acc + curr.logs.length, 0);

  let avgConfidence = 0;
  let avgCommunication = 0;
  let scoreSamples = 0;

  sessions.forEach(session => {
    session.logs.forEach(log => {
      const confidence = log.response.coachFeedback?.confidenceRating || log.response.confidenceScore || 0;
      const communication = log.response.coachFeedback?.communicationScore || 0;
      if (confidence > 0) {
        avgConfidence += confidence;
        scoreSamples++;
      }
      if (communication > 0) {
        avgCommunication += communication;
      }
    });
  });

  if (scoreSamples > 0) {
    avgConfidence = Math.round(avgConfidence / scoreSamples);
    avgCommunication = Math.round(avgCommunication / scoreSamples);
  }

  const selectedSession = sessions.find(s => s.id === selectedSessionId);
  const selectedLog = selectedSession?.logs.find(l => l.id === selectedLogId);

  return (
    <div className="space-y-6" id="interview-history-tab">
      
      {/* Banner / Header */}
      <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-xs flex flex-col md:flex-row gap-5 items-start md:items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <History className="w-5 h-5 text-indigo-600" /> Interview & Session History
          </h2>
          <p className="text-slate-500 text-xs">
            Review detailed reports from previous audio listening runs. Drill down into historical category metrics, communication ratings, and generated detailed answer templates.
          </p>
        </div>

        {sessions.length > 0 && (
          <button
            id="clear-all-sessions-btn"
            onClick={() => {
              if (window.confirm("Are you sure you want to permanently delete all previous interview sessions? This cannot be undone.")) {
                onClearHistory();
                setSelectedSessionId(null);
                setSelectedLogId(null);
              }
            }}
            className="bg-red-50 hover:bg-red-100 text-red-600 font-semibold text-xs px-4 py-2.5 rounded-lg flex items-center gap-1 cursor-pointer transition border border-red-200"
          >
            <Trash2 className="w-4 h-4" /> Reset History
          </button>
        )}
      </div>

      {sessions.length === 0 ? (
        <div className="bg-white border border-slate-50 rounded-xl p-12 text-center text-slate-400 text-xs" id="empty-history-alert">
          <History className="w-12 h-12 mx-auto text-slate-200 mb-3" />
          <p className="font-medium text-slate-500">No previous logs indexed.</p>
          <p className="text-slate-400 mt-1 max-w-sm mx-auto">
            Once you launch a Live Interview session and start transcribing interviewer questions, your generated suggestions and feedback logs will gather here!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* List of Sessions (1/3 column) */}
          <div className="space-y-3 lg:col-span-1">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block px-1">
              Previous Runs ({sessions.length})
            </span>

            <div className="space-y-2" id="sessions-sidebar-accordion">
              {sessions.map((session) => {
                const isActive = selectedSessionId === session.id;
                
                return (
                  <div key={session.id} className={`border rounded-xl transition duration-150 overflow-hidden ${
                    isActive ? "border-slate-400 bg-slate-50/50" : "border-slate-100 bg-white hover:border-slate-300"
                  }`}>
                    <button
                      id={`session-hdr-btn-${session.id}`}
                      onClick={() => {
                        setSelectedSessionId(isActive ? null : session.id);
                        setSelectedLogId(null);
                      }}
                      className="w-full text-left p-4 space-y-2 cursor-pointer focus:outline-hidden"
                    >
                      <div className="flex justify-between items-start gap-1">
                        <div className="space-y-0.5">
                          <h3 className="font-extrabold text-slate-900 text-xs">
                            {session.role} <span className="font-normal text-slate-400">at</span> {session.company}
                          </h3>
                          <span className="text-[10px] text-slate-400 flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-slate-300" /> {session.date}
                          </span>
                        </div>
                        <span className="bg-indigo-50 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded-md shrink-0">
                          {session.logs.length} Questions
                        </span>
                      </div>
                    </button>

                    {/* Questions accordion of the selected session */}
                    {isActive && (
                      <div className="border-t border-slate-150 bg-white p-2 space-y-1" id={`session-logs-list-${session.id}`}>
                        {session.logs.length === 0 ? (
                          <p className="text-[10px] text-slate-400 p-2 italic">No logs capture during this run.</p>
                        ) : (
                          session.logs.map((log) => (
                            <button
                              key={log.id}
                              id={`log-item-${log.id}`}
                              onClick={() => setSelectedLogId(log.id)}
                              className={`w-full text-left p-2.5 rounded-lg text-xs leading-snug transition flex items-start gap-2 cursor-pointer ${
                                selectedLogId === log.id 
                                  ? "bg-slate-900 text-white font-medium" 
                                  : "text-slate-600 hover:bg-slate-50"
                              }`}
                            >
                              <CornerDownRight className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${selectedLogId === log.id ? "text-indigo-400" : "text-slate-400"}`} />
                              <span className="line-clamp-2">{log.question}</span>
                            </button>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Drill-down Report Panel (2/3 columns) */}
          <div className="lg:col-span-2 space-y-4">
            {selectedLog ? (
              <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-xs space-y-5" id="drill-down-log-details">
                {/* Header overview */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap gap-1.5 items-center">
                      <span className="bg-indigo-50 text-indigo-700 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md">
                        {selectedLog.response.category}
                      </span>
                      <span className="text-[10px] text-slate-400">Captured: {selectedLog.timestamp}</span>
                    </div>
                    <div className="text-slate-500 text-xs">
                      Interviewer Asked:
                    </div>
                    <h3 className="text-sm font-black text-slate-900 leading-snug">
                      "{selectedLog.question}"
                    </h3>
                  </div>
                </div>

                {/* Answers Switch / Overview */}
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Executive Quick Answer</span>
                    <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 border border-slate-100 rounded-xl p-4 whitespace-pre-line font-medium">
                      {selectedLog.response.answers.quick}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Technical Deep-Dive Blueprint</span>
                    <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 border border-slate-100 rounded-xl p-4 whitespace-pre-line font-mono font-medium">
                      {selectedLog.response.answers.deepDive}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">STAR Case Story Layout</span>
                    <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 border border-slate-100 rounded-xl p-4 whitespace-pre-line font-medium">
                      {selectedLog.response.answers.star}
                    </p>
                  </div>

                  {/* Coach rating bar */}
                  <div className="border border-slate-100 bg-slate-50/55 rounded-xl p-4 grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Prep Confidence Score</span>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                          <div 
                            className="bg-indigo-600 h-2 rounded-full" 
                            style={{ width: `${selectedLog.response.coachFeedback?.confidenceRating || selectedLog.response.confidenceScore || 50}%` }} 
                          />
                        </div>
                        <span className="text-xs font-bold text-slate-800">
                          {selectedLog.response.coachFeedback?.confidenceRating || selectedLog.response.confidenceScore || 50}%
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Communication Rating</span>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                          <div 
                            className="bg-emerald-600 h-2 rounded-full" 
                            style={{ width: `${selectedLog.response.coachFeedback?.communicationScore || 65}%` }} 
                          />
                        </div>
                        <span className="text-xs font-bold text-slate-800">
                          {selectedLog.response.coachFeedback?.communicationScore || 65}%
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Missing Elements / Suggestions */}
                  {selectedLog.response.coachFeedback?.missingPoints && selectedLog.response.coachFeedback.missingPoints.length > 0 && (
                    <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-4 space-y-2">
                      <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block">Missing High-Impact Elements To Say</span>
                      <ul className="list-disc pl-4 text-xs text-amber-900 space-y-1 font-medium">
                        {selectedLog.response.coachFeedback.missingPoints.map((pt, idx) => (
                          <li key={idx}>{pt}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Ideal terminology highlights */}
                  {selectedLog.response.keywordsToMention && selectedLog.response.keywordsToMention.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold text-slate-400 tracking-wider block">Linked Industry Keywords:</span>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedLog.response.keywordsToMention.map((kw, idx) => (
                          <span key={idx} className="bg-slate-100 text-slate-700 text-[10px] font-semibold px-2 py-0.5 rounded-md">
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-white border border-slate-50 rounded-xl p-10 text-center text-slate-400 text-xs shadow-xs space-y-4" id="select-log-prompt">
                <BarChart className="w-10 h-10 mx-auto text-slate-350" />
                <div className="space-y-1">
                  <h3 className="font-extrabold text-slate-850 text-sm">Historical Run Telemetry Analytics</h3>
                  <p className="max-w-md mx-auto text-slate-500">
                    To start drilling down on specific interview responses, select a historic session node on the left panel, then choose the recorded question log item.
                  </p>
                </div>

                {/* Overarching stats overview */}
                <div className="pt-4 border-t border-slate-100 grid grid-cols-3 gap-2 max-w-sm mx-auto">
                  <div className="p-2 bg-slate-50 rounded-lg">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Total logs</span>
                    <span className="font-extrabold text-slate-900 text-base">{totalLogsCount} Qs</span>
                  </div>
                  <div className="p-2 bg-slate-50 rounded-lg">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Avg Conf.</span>
                    <span className="font-extrabold text-indigo-700 text-base">{avgConfidence || 75}%</span>
                  </div>
                  <div className="p-2 bg-slate-50 rounded-lg">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Avg Comm.</span>
                    <span className="font-extrabold text-emerald-700 text-base">{avgCommunication || 80}%</span>
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  );
}
