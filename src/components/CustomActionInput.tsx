import React, { useState } from 'react';
import { Send, Sparkles, Wand2, Search, Flame, Shield, HelpCircle } from 'lucide-react';
import { audio } from '../utils/audio';

interface CustomActionInputProps {
  onExecuteAction: (customAction: string) => void;
  disabled: boolean;
}

const ACTION_SUGGESTIONS = [
  'Harvest bioluminescent glowcaps and inspect their spore spores',
  'Scale the hollow ironwood trunk to scout the canopy',
  'Whisper the ancient proto-membrane chant to ward off predators',
  'Search for forgotten precursor organelles half-buried in the moss',
  'Coat my blade with corrosive shelf fungus sap',
  'Listen deeply with my ear pressed against the living bark',
];

export const CustomActionInput: React.FC<CustomActionInputProps> = ({
  onExecuteAction,
  disabled,
}) => {
  const [input, setInput] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || disabled) return;
    audio.playClick();
    onExecuteAction(input.trim());
    setInput('');
    setShowSuggestions(false);
  };

  const handleSelectSuggestion = (suggestion: string) => {
    audio.playClick();
    onExecuteAction(suggestion);
    setShowSuggestions(false);
  };

  return (
    <div className="w-full bg-zinc-950 border-t border-zinc-800 p-3 sm:p-4">
      <div className="max-w-4xl mx-auto space-y-2.5">
        {/* Input Form */}
        <form onSubmit={handleSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={disabled}
              placeholder="What will you do? (e.g. 'I cast a spore ward and search the hollow roots...')"
              className="w-full bg-zinc-900 border border-zinc-750 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-50 transition shadow-inner font-serif"
            />
            <button
              type="button"
              onClick={() => setShowSuggestions(!showSuggestions)}
              disabled={disabled}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-emerald-400 text-xs rounded transition"
              title="View Action Suggestions"
            >
              <Sparkles className="w-4 h-4" />
            </button>
          </div>

          <button
            type="submit"
            disabled={disabled || !input.trim()}
            className="flex items-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-white text-sm font-semibold transition shadow-md hover:shadow-[0_0_15px_rgba(16,185,129,0.3)] shrink-0"
          >
            <span>Act</span>
            <Send className="w-4 h-4" />
          </button>
        </form>

        {/* Suggestions Popover / Drawer */}
        {showSuggestions && (
          <div className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl space-y-2 shadow-xl animate-in fade-in slide-in-from-bottom-2">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span className="font-semibold text-emerald-400 flex items-center gap-1">
                <Wand2 className="w-3.5 h-3.5" /> Creative Whisperwood Prompts
              </span>
              <button
                onClick={() => setShowSuggestions(false)}
                className="text-[11px] text-zinc-500 hover:text-zinc-300"
              >
                Close
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {ACTION_SUGGESTIONS.map((suggestion, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectSuggestion(suggestion)}
                  disabled={disabled}
                  className="text-left text-xs p-2 rounded-lg bg-zinc-800/80 hover:bg-emerald-950/40 hover:border-emerald-700/50 border border-zinc-700/40 text-zinc-300 hover:text-emerald-300 transition line-clamp-1"
                >
                  &ldquo;{suggestion}&rdquo;
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
