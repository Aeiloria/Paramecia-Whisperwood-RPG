import React, { useEffect, useRef } from 'react';
import { NarrativeEntry, ChoiceOption, DiceRollResult } from '../types/game';
import { 
  Sparkles, Shield, Skull, Award, Wand2, Compass, 
  MessageSquare, ChevronRight, Dices, AlertCircle 
} from 'lucide-react';
import { audio } from '../utils/audio';

interface StoryLogProps {
  history: NarrativeEntry[];
  availableChoices: ChoiceOption[];
  isGenerating: boolean;
  onSelectChoice: (choice: ChoiceOption) => void;
}

export const StoryLog: React.FC<StoryLogProps> = ({
  history,
  availableChoices,
  isGenerating,
  onSelectChoice,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [history, isGenerating, availableChoices]);

  const renderBadgeForType = (type: NarrativeEntry['type'], speaker?: string) => {
    switch (type) {
      case 'player_action':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-700/50 font-medium">
            <Compass className="w-3 h-3" /> {speaker || 'Your Action'}
          </span>
        );
      case 'combat':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-rose-950/80 text-rose-300 border border-rose-700/50 font-medium">
            <Skull className="w-3 h-3" /> {speaker || 'Encounter'}
          </span>
        );
      case 'whisper':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-indigo-950/80 text-indigo-300 border border-indigo-700/50 font-medium">
            <Sparkles className="w-3 h-3" /> Mycelial Whisper
          </span>
        );
      case 'loot':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-amber-950/80 text-amber-300 border border-amber-700/50 font-medium">
            <Award className="w-3 h-3" /> Spoils of the Wood
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700 font-medium">
            <MessageSquare className="w-3 h-3" /> {speaker || 'The Whisperwood'}
          </span>
        );
    }
  };

  const renderDiceRollBadge = (roll: DiceRollResult) => {
    const isCrit = roll.isCriticalSuccess;
    const isFail = roll.isCriticalFailure;
    const isSuccess = roll.isSuccess;

    return (
      <div className={`mt-2 p-3 rounded-lg border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs ${
        isCrit
          ? 'bg-amber-950/40 border-amber-500/80 text-amber-200'
          : isFail
          ? 'bg-rose-950/40 border-rose-500/80 text-rose-200'
          : isSuccess
          ? 'bg-emerald-950/40 border-emerald-600/70 text-emerald-200'
          : 'bg-zinc-900 border-zinc-700 text-zinc-300'
      }`}>
        <div className="flex items-center gap-2">
          <Dices className={`w-4 h-4 ${isCrit ? 'text-amber-400 animate-spin' : isSuccess ? 'text-emerald-400' : 'text-rose-400'}`} />
          <span className="font-semibold uppercase tracking-wider">{roll.reason || 'Check'}:</span>
          <span className="font-mono">
            d20 ({roll.dice}) + {roll.modifier} [{roll.statName}] = <strong className="text-sm">{roll.total}</strong>
          </span>
          {roll.difficulty && (
            <span className="text-zinc-400 font-mono">(DC {roll.difficulty})</span>
          )}
        </div>

        <div className="font-bold tracking-wide">
          {isCrit ? (
            <span className="text-amber-300 uppercase">★ CRITICAL SUCCESS (NAT 20) ★</span>
          ) : isFail ? (
            <span className="text-rose-400 uppercase">☠ CRITICAL FAILURE (NAT 1) ☠</span>
          ) : isSuccess ? (
            <span className="text-emerald-400">✓ SUCCESS</span>
          ) : (
            <span className="text-rose-400">✗ FAILED</span>
          )}
        </div>
      </div>
    );
  };

  const getRiskBadge = (risk?: string) => {
    switch (risk) {
      case 'safe':
        return <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-950/70 text-emerald-400 border border-emerald-800">Safe</span>;
      case 'moderate':
        return <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-950/70 text-amber-400 border border-amber-800">Moderate</span>;
      case 'perilous':
        return <span className="text-[10px] px-1.5 py-0.5 rounded bg-orange-950/70 text-orange-400 border border-orange-800">Perilous</span>;
      case 'deadly':
        return <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-950/70 text-rose-400 border border-rose-800 font-bold">Deadly</span>;
      default:
        return null;
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-zinc-950/60 relative">
      {/* Scrollable Story Logs Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 scrollbar-thin scrollbar-thumb-zinc-800 scrollbar-track-transparent"
      >
        {history.map((entry) => (
          <div
            key={entry.id}
            className={`p-4 sm:p-5 rounded-xl border transition-all ${
              entry.type === 'player_action'
                ? 'bg-zinc-900/90 border-emerald-900/40 ml-4 sm:ml-12 shadow-[0_0_15px_rgba(16,185,129,0.05)]'
                : entry.type === 'combat'
                ? 'bg-zinc-900/90 border-rose-900/40 mr-2 sm:mr-8 shadow-[0_0_15px_rgba(244,63,94,0.08)]'
                : 'bg-zinc-900/80 border-zinc-800/80 mr-4 sm:mr-12 shadow-sm'
            }`}
          >
            {/* Header / Speaker Info */}
            <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-zinc-800/60">
              <div className="flex items-center gap-2">
                {renderBadgeForType(entry.type, entry.speaker)}
                {entry.locationName && (
                  <span className="text-[11px] text-zinc-500 font-serif italic">
                    in {entry.locationName}
                  </span>
                )}
              </div>
              <span className="text-[10px] text-zinc-500 font-mono">
                {entry.timestamp}
              </span>
            </div>

            {/* Narrative Content */}
            <div className="text-zinc-200 text-sm sm:text-base leading-relaxed font-serif tracking-wide whitespace-pre-line">
              {entry.content}
            </div>

            {/* Optional Dice Roll Breakdown */}
            {entry.roll && renderDiceRollBadge(entry.roll)}

            {/* Optional Ambient Whisper Quote */}
            {entry.ambientSound && (
              <div className="mt-3 p-2.5 rounded-lg bg-indigo-950/20 border border-indigo-800/30 text-indigo-300 text-xs italic font-serif flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span>{entry.ambientSound}</span>
              </div>
            )}
          </div>
        ))}

        {/* Loading Spinner for AI Narrative Generation */}
        {isGenerating && (
          <div className="p-4 rounded-xl bg-zinc-900/90 border border-emerald-800/40 flex items-center gap-3 text-emerald-400 text-sm animate-pulse">
            <Sparkles className="w-5 h-5 animate-spin" />
            <div className="space-y-1">
              <p className="font-semibold font-serif">The Whisperwood is murmuring...</p>
              <p className="text-xs text-zinc-400">Deciphering mycorrhizal resonance & shaping your fate in Paramecia.</p>
            </div>
          </div>
        )}
      </div>

      {/* Action Choices Section */}
      {!isGenerating && availableChoices.length > 0 && (
        <div className="border-t border-zinc-800/80 bg-zinc-950/95 p-3 sm:p-5 backdrop-blur-md">
          <div className="max-w-4xl mx-auto space-y-2.5">
            <div className="flex items-center justify-between text-xs text-zinc-400 font-semibold uppercase tracking-wider px-1">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <Compass className="w-3.5 h-3.5" /> Direct Your Course:
              </span>
              <span className="text-[11px] text-zinc-500 font-normal">Choose an action or enter a custom prompt below</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {availableChoices.map((choice) => (
                <button
                  key={choice.id}
                  onClick={() => {
                    audio.playClick();
                    onSelectChoice(choice);
                  }}
                  className="group flex items-start justify-between p-3 rounded-xl bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 hover:border-emerald-600/60 text-left transition duration-200 shadow-sm hover:shadow-[0_0_15px_rgba(16,185,129,0.1)] relative"
                >
                  <div className="space-y-1 pr-2">
                    <p className="text-xs sm:text-sm font-medium text-zinc-200 group-hover:text-emerald-300 transition">
                      {choice.text}
                    </p>
                    <div className="flex items-center gap-2">
                      {choice.requiredCheck && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-amber-400 border border-amber-800/40 font-mono">
                          [{choice.requiredCheck.attribute.toUpperCase()} DC {choice.requiredCheck.difficulty}]
                        </span>
                      )}
                      {getRiskBadge(choice.riskLevel)}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition shrink-0 mt-0.5" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
