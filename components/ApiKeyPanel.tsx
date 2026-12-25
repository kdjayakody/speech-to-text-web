import React, { useState } from 'react';
import { KeyRound, CheckCircle2, Trash2 } from 'lucide-react';
import {
  clearStoredApiKey,
  getEnvApiKey,
  getStoredApiKey,
  setStoredApiKey,
} from '../utils/apiKey';

interface ApiKeyPanelProps {
  onChange: () => void;
}

const ApiKeyPanel: React.FC<ApiKeyPanelProps> = ({ onChange }) => {
  const envKeyPresent = Boolean(getEnvApiKey());
  const [storedKey, setStoredKey] = useState(() => getStoredApiKey());
  const [draft, setDraft] = useState('');
  const [saved, setSaved] = useState(false);

  const usingStoredKey = Boolean(storedKey);
  const ready = usingStoredKey || envKeyPresent;

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    const next = draft.trim();
    if (!next) return;
    setStoredApiKey(next);
    setStoredKey(next);
    setDraft('');
    setSaved(true);
    onChange();
    window.setTimeout(() => setSaved(false), 2000);
  };

  const handleClear = () => {
    clearStoredApiKey();
    setStoredKey('');
    setDraft('');
    onChange();
  };

  return (
    <section className="max-w-4xl mx-auto mb-6 bg-slate-800/60 border border-white/5 rounded-2xl p-4 md:p-5">
      <div className="flex items-start gap-3 mb-3">
        <div className="w-9 h-9 rounded-xl bg-slate-700 flex items-center justify-center shrink-0">
          <KeyRound size={18} className="text-cyan-300" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-white">Gemini API key</h2>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
            {envKeyPresent && !usingStoredKey
              ? 'A local development key is loaded from the environment. You can still paste your own key; it stays in this browser only.'
              : 'This public demo does not include an API key. Paste your Gemini key to use Live Conversation and file transcription. The key is stored only in this browser (localStorage) and is never committed to the repository.'}
          </p>
        </div>
      </div>

      {ready && (
        <div className="flex items-center gap-2 text-emerald-400 text-xs mb-3">
          <CheckCircle2 size={14} />
          <span>
            {usingStoredKey
              ? 'Using the API key saved in this browser.'
              : 'Using the API key from the local environment.'}
          </span>
        </div>
      )}

      <form onSubmit={handleSave} className="flex flex-col sm:flex-row gap-2">
        <input
          type="password"
          autoComplete="off"
          spellCheck={false}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={usingStoredKey ? 'Paste a new key to replace the saved one' : 'Paste your Gemini API key'}
          className="flex-1 bg-slate-900/80 border border-slate-600 rounded-xl px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/60"
        />
        <button
          type="submit"
          disabled={!draft.trim()}
          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium"
        >
          {saved ? 'Saved' : 'Save key'}
        </button>
        {usingStoredKey && (
          <button
            type="button"
            onClick={handleClear}
            className="px-3 py-2 rounded-xl border border-slate-600 text-slate-300 hover:bg-slate-700 text-sm inline-flex items-center justify-center gap-1"
          >
            <Trash2 size={14} />
            Clear
          </button>
        )}
      </form>
    </section>
  );
};

export default ApiKeyPanel;
