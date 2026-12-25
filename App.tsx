import React, { useState } from 'react';
import { AppMode } from './types';
import LiveMode from './components/LiveMode';
import FileMode from './components/FileMode';
import ApiKeyPanel from './components/ApiKeyPanel';
import { Mic2, FileAudio, Sparkles } from 'lucide-react';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.LIVE);
  const [apiKeyVersion, setApiKeyVersion] = useState(0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-[#0f172a] to-[#0b1120] text-slate-200 p-4 md:p-8">
      
      {/* Header */}
      <header className="max-w-4xl mx-auto mb-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-cyan-400 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Sparkles className="text-white" size={20} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Gemini Voice AI</h1>
            <p className="text-xs text-slate-400 font-medium tracking-wide uppercase">Sinhala & English Transcriber</p>
          </div>
        </div>
      </header>

      <ApiKeyPanel onChange={() => setApiKeyVersion((version) => version + 1)} />

      {/* Main Card */}
      <main className="max-w-4xl mx-auto bg-slate-800/50 backdrop-blur-xl border border-white/5 rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[75vh]">
        
        {/* Navigation Tabs */}
        <div className="flex p-2 bg-slate-900/50 border-b border-white/5">
          <button
            onClick={() => setMode(AppMode.LIVE)}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
              mode === AppMode.LIVE
                ? 'bg-slate-700 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Mic2 size={18} />
            Live Conversation
          </button>
          <button
            onClick={() => setMode(AppMode.UPLOAD)}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
              mode === AppMode.UPLOAD
                ? 'bg-slate-700 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <FileAudio size={18} />
            Upload File
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-grow p-4 md:p-6 overflow-hidden">
          {mode === AppMode.LIVE ? <LiveMode key={apiKeyVersion} /> : <FileMode key={apiKeyVersion} />}
        </div>
        
      </main>

      <footer className="max-w-4xl mx-auto mt-6 text-center text-slate-500 text-xs">
        <p>Powered by Gemini 2.5 Flash & Gemini Live API</p>
      </footer>
    </div>
  );
};

export default App;
