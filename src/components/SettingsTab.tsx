import React from "react";
import { AppSettings } from "../types";
import { 
  Settings, 
  Cpu, 
  Volume2, 
  Sliders, 
  CornerDownRight, 
  Flame, 
  Glasses, 
  Sparkles, 
  ShieldAlert,
  Terminal,
  RefreshCw
} from "lucide-react";

interface SettingsTabProps {
  settings: AppSettings;
  onChangeSettings: (settings: AppSettings) => void;
  onResetToDefault: () => void;
}

export default function SettingsTab({ 
  settings, 
  onChangeSettings, 
  onResetToDefault 
}: SettingsTabProps) {

  const handleFieldChange = (key: keyof AppSettings, value: any) => {
    onChangeSettings({
      ...settings,
      [key]: value
    });
  };

  return (
    <div className="space-y-6" id="settings-tab-container">
      
      {/* Intro Header */}
      <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-xs flex flex-col md:flex-row gap-5 items-start md:items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Settings className="w-5 h-5 text-indigo-600" /> Core Copilot Settings
          </h2>
          <p className="text-slate-500 text-xs">
            Refine generative parameters, select LLM layers, customize real-time vocal synthesizing rates, and specify global profile filter directions.
          </p>
        </div>

        <button
          id="reset-settings-defaults-btn"
          onClick={() => {
            if (window.confirm("Restore settings to default?")) {
              onResetToDefault();
            }
          }}
          className="shrink-0 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold text-xs px-4 py-2.5 rounded-lg border border-slate-200 transition flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Reset Defaults
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left main forms segment (2/3 columns) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Section: Generative model config */}
          <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2 border-b border-indigo-50 pb-2">
              <Cpu className="w-4 h-4 text-indigo-600" /> LLM Generation Engine
            </h3>

            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block" htmlFor="settings-model-select">Target Model</label>
                  <select
                    id="settings-model-select"
                    value={settings.modelName}
                    onChange={(e) => handleFieldChange("modelName", e.target.value)}
                    className="w-full text-xs font-semibold p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-1 focus:ring-indigo-600 focus:bg-white"
                  >
                    <option value="gemini-3.5-flash">gemini-3.5-flash (Balanced speed & quality - default)</option>
                    <option value="gemini-3.1-pro-preview">gemini-3.1-pro-preview (Complex technical & architectural reasoning)</option>
                    <option value="gemini-3.1-flash-lite">gemini-3.1-flash-lite (Ultra low latency & high availability)</option>
                  </select>
                  <p className="text-[10px] text-slate-400 leading-normal">
                    *Our API requests utilize the latest official Gemini models. Flash is strongly recommended to maintain below-3-seconds real-time feedback loops.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block" htmlFor="settings-temp-input">Temperature (Creativity/Precision)</label>
                  <div className="flex items-center gap-3">
                    <input
                      id="settings-temp-input"
                      type="range"
                      min="0.1"
                      max="1.0"
                      step="0.1"
                      value={settings.temperature}
                      onChange={(e) => handleFieldChange("temperature", parseFloat(e.target.value))}
                      className="flex-1 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />
                    <span className="text-xs font-bold text-slate-800 shrink-0 bg-slate-100 px-2 py-0.5 rounded-md w-10 text-center">
                      {settings.temperature}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-normal">
                    *Lower settings (0.1 - 0.3) provide highly exact, resume-aligned answers. Higher settings (0.7 - 1.0) suggest creative wording alternatives.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Section: Audio synthesis feedback config */}
          <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2 border-b border-indigo-50 pb-2">
              <Volume2 className="w-4 h-4 text-indigo-600" /> Audio listening & Synthesis Settings
            </h3>

            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2 p-3 bg-slate-50/50 rounded-lg border border-slate-100">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700 block cursor-pointer" htmlFor="settings-continuous-toggle">Continuous Microphone Pipeline</label>
                    <input
                      id="settings-continuous-toggle"
                      type="checkbox"
                      checked={settings.continuousListening}
                      onChange={(e) => handleFieldChange("continuousListening", e.target.checked)}
                      className="w-4 h-4 text-indigo-600 border-slate-300 rounded-sm focus:ring-indigo-500 cursor-pointer"
                    />
                  </div>
                  <p className="text-[10px] text-slate-400 leading-normal">
                    When checked, the speech engine keeps transcribing non-stop without forcing you to press capture keys and handles audio chunks inside buffers.
                  </p>
                </div>

                <div className="space-y-2 p-3 bg-slate-50/50 rounded-lg border border-slate-100">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700 block cursor-pointer" htmlFor="settings-voice-toggle">Auditory Voice Synthesis Feedback</label>
                    <input
                      id="settings-voice-toggle"
                      type="checkbox"
                      checked={settings.voiceSynthesisEnabled}
                      onChange={(e) => handleFieldChange("voiceSynthesisEnabled", e.target.checked)}
                      className="w-4 h-4 text-indigo-600 border-slate-300 rounded-sm focus:ring-indigo-500 cursor-pointer"
                    />
                  </div>
                  <p className="text-[10px] text-slate-400 leading-normal">
                    Ideal for training drills. Real-time synthesized audio text-to-speech reads out Gemini's generated behavioral or structural advice highlights automatically.
                  </p>
                </div>
              </div>

              {settings.voiceSynthesisEnabled && (
                <div className="space-y-1.5 p-3.5 bg-indigo-50/30 border border-indigo-100 rounded-xl">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block" htmlFor="settings-voice-speed">Voice Synthesis Output Speed</label>
                  <div className="flex items-center gap-3">
                    <input
                      id="settings-voice-speed"
                      type="range"
                      min="0.5"
                      max="2.0"
                      step="0.1"
                      value={settings.voiceSpeedSpeed}
                      onChange={(e) => handleFieldChange("voiceSpeedSpeed", parseFloat(e.target.value))}
                      className="flex-1 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />
                    <span className="text-xs font-bold text-slate-800 bg-white px-2 py-0.5 rounded-md shadow-2xs border border-indigo-150">
                      {settings.voiceSpeedSpeed}x
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Section: Custom Global Prompt Instructions */}
          <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2 border-b border-indigo-50 pb-2">
              <Terminal className="w-4 h-4 text-indigo-600" /> Customized Copilot Prompt Context
            </h3>

            <div className="space-y-2">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block" htmlFor="settings-prompt-textarea">Continuous Prompt Injection Rules</label>
              <textarea
                id="settings-prompt-textarea"
                rows={5}
                value={settings.customSystemPrompt}
                onChange={(e) => handleFieldChange("customSystemPrompt", e.target.value)}
                placeholder="Ex. Focus heavily on GCP data pipeline engineering. Avoid using python unless specifically asked. Highlight Java microservice spring concurrency..."
                className="w-full text-xs font-mono p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-1 focus:ring-indigo-600 focus:bg-white leading-relaxed"
              />
              <p className="text-[10px] text-slate-400 leading-normal">
                *These configuration instructions are appended directly to the core prompt model templates, allowing you to fine-tune recommendations on the fly!
              </p>
            </div>
          </div>

        </div>

        {/* Right Info pane (1/3 columns) */}
        <div className="space-y-4">
          <div className="bg-slate-900 text-white rounded-xl p-5 shadow-xs space-y-4">
            <h3 className="font-bold text-sm tracking-tight flex items-center gap-1.5">
              <ShieldAlert className="w-4.5 h-4.5 text-indigo-300" /> Operational Principles
            </h3>

            <div className="space-y-3.5 text-xs text-slate-300 leading-relaxed">
              <p>
                <strong>No Candidate Impersonation:</strong> The Copilot acts purely as a high-integrity silent assistant. It parses questions and displays helpful talking points on your display. It will never generate synthetically cloned speak outputs or attempt to automate interview feedback.
              </p>
              <p>
                <strong>Zero Audio Logs Leaks:</strong> Audio processing is processed fully client-side and then dispatched directly to the secure Gemini platform. No recordings or transcribing fragments are permanently cached on external public servers.
              </p>
              <p>
                <strong>Resume Alignment:</strong> By anchoring your prompt context, you guarantee that answer templates utilize your precise metrics and experience targets.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
