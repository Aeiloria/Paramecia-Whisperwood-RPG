import React, { useState } from 'react';
import { Quest, LoreEntry } from '../types/game';
import { 
  X, BookOpen, Sparkles, CheckCircle2, Circle, 
  Users, Globe, Bug, HelpCircle, Shield, Award
} from 'lucide-react';
import { audio } from '../utils/audio';

interface CodexModalProps {
  quests: Quest[];
  lore: LoreEntry[];
  whispersCollected: string[];
  isOpen: boolean;
  onClose: () => void;
}

export const CodexModal: React.FC<CodexModalProps> = ({
  quests,
  lore,
  whispersCollected,
  isOpen,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'quests' | 'lore' | 'whispers'>('quests');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  if (!isOpen) return null;

  const categories = ['All', 'World', 'Creatures', 'Factions', 'Arcana'];

  const filteredLore = lore.filter((entry) => {
    if (selectedCategory === 'All') return true;
    return entry.category === selectedCategory;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-6 overflow-y-auto">
      <div className="bg-zinc-950 border border-zinc-800 rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/60">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-indigo-400" />
            <h2 className="text-lg font-bold text-zinc-100">Paramecia Codex & Quest Log</h2>
          </div>

          <button
            onClick={() => { audio.playClick(); onClose(); }}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main Tabs */}
        <div className="flex items-center gap-2 px-5 py-3 border-b border-zinc-800/80 bg-zinc-900/40 text-xs font-semibold">
          <button
            onClick={() => { audio.playClick(); setActiveTab('quests'); }}
            className={`px-4 py-1.5 rounded-lg transition ${activeTab === 'quests' ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:bg-zinc-800'}`}
          >
            Active Quests ({quests.length})
          </button>
          <button
            onClick={() => { audio.playClick(); setActiveTab('lore'); }}
            className={`px-4 py-1.5 rounded-lg transition ${activeTab === 'lore' ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:bg-zinc-800'}`}
          >
            World Lore ({lore.length})
          </button>
          <button
            onClick={() => { audio.playClick(); setActiveTab('whispers'); }}
            className={`px-4 py-1.5 rounded-lg transition ${activeTab === 'whispers' ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:bg-zinc-800'}`}
          >
            Mycelial Whispers ({whispersCollected.length})
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {/* Quests Tab */}
          {activeTab === 'quests' && (
            <div className="space-y-4">
              {quests.length === 0 ? (
                <p className="text-center text-zinc-500 py-8 text-sm font-serif">No active quests. Explore Whisperwood to meet mentors and elders.</p>
              ) : (
                quests.map((quest) => {
                  const isComplete = quest.status === 'completed';
                  return (
                    <div key={quest.id} className="p-4 rounded-xl bg-zinc-900/80 border border-zinc-800 space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-700/50 font-medium">
                              Quest
                            </span>
                            <h3 className="text-sm font-bold text-zinc-100">{quest.title}</h3>
                          </div>
                          <p className="text-xs text-zinc-400 font-serif mt-1">Given by: {quest.giver}</p>
                        </div>

                        {isComplete ? (
                          <span className="flex items-center gap-1 text-xs text-emerald-400 font-semibold">
                            <CheckCircle2 className="w-4 h-4" /> Completed
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-xs text-amber-400 font-semibold">
                            <Circle className="w-3.5 h-3.5 fill-amber-500/20" /> In Progress ({quest.currentStage}/{quest.totalStages})
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-zinc-300 font-serif leading-relaxed">{quest.description}</p>

                      {/* Current Objective */}
                      <div className="p-2.5 rounded-lg bg-zinc-950/80 border border-zinc-800/80 text-xs">
                        <span className="font-semibold text-emerald-400">Current Objective: </span>
                        <span className="text-zinc-200">{quest.objective}</span>
                      </div>

                      {/* Rewards */}
                      <div className="flex items-center gap-3 text-xs text-zinc-400 font-mono pt-1">
                        <span>Rewards:</span>
                        <span className="text-amber-300">+{quest.reward.gold} Gold</span>
                        <span className="text-emerald-300">+{quest.reward.xp} XP</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* Lore Tab */}
          {activeTab === 'lore' && (
            <div className="space-y-4">
              {/* Category Filter Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto text-xs pb-1">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => { audio.playClick(); setSelectedCategory(cat); }}
                    className={`px-3 py-1 rounded-lg transition font-medium ${
                      selectedCategory === cat
                        ? 'bg-emerald-600 text-white'
                        : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-3">
                {filteredLore.map((entry) => (
                  <div key={entry.id} className="p-4 rounded-xl bg-zinc-900/80 border border-zinc-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="p-1.5 rounded-lg bg-indigo-950/60 text-indigo-400 border border-indigo-800/40">
                          <BookOpen className="w-3.5 h-3.5" />
                        </span>
                        <h4 className="text-sm font-bold text-zinc-100">{entry.title}</h4>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400">
                        {entry.category}
                      </span>
                    </div>
                    <p className="text-xs text-emerald-400/90 font-serif italic">{entry.summary}</p>
                    <p className="text-xs text-zinc-300 font-serif leading-relaxed border-t border-zinc-800/60 pt-2">
                      {entry.details}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Whispers Tab */}
          {activeTab === 'whispers' && (
            <div className="space-y-3">
              <p className="text-xs text-zinc-400 font-serif italic mb-2">
                Fragments of ancient memories captured from the resonant trees of the Whisperwood.
              </p>
              {whispersCollected.length === 0 ? (
                <p className="text-center text-zinc-500 py-8 text-sm font-serif">No whispers recorded yet. Attune your senses in the forest.</p>
              ) : (
                whispersCollected.map((whisper, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-indigo-950/20 border border-indigo-800/40 flex items-start gap-2.5">
                    <Sparkles className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                    <p className="text-xs text-indigo-200 font-serif italic leading-relaxed">
                      {whisper}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
