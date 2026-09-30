import React, { useState } from 'react';
import { PlayerCharacter, LocationNode } from '../types/game';
import { 
  Volume2, VolumeX, BookOpen, Backpack, Map as MapIcon, 
  User, Sparkles, Heart, Droplets, RotateCcw, AlertTriangle,
  Award, Compass
} from 'lucide-react';
import { audio } from '../utils/audio';

interface HeaderProps {
  player: PlayerCharacter;
  location: LocationNode;
  timeOfDay: string;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenInventory: () => void;
  onOpenCodex: () => void;
  onOpenQuests?: () => void;
  onOpenRelationships: () => void;
  onOpenMap: () => void;
  onOpenCharacterSheet: () => void;
  onResetGame: () => void;
  activeQuestCount?: number;
  nearbyNpcName?: string;
}

export const Header: React.FC<HeaderProps> = ({
  player,
  location,
  timeOfDay,
  soundEnabled,
  onToggleSound,
  onOpenInventory,
  onOpenCodex,
  onOpenQuests,
  onOpenRelationships,
  onOpenMap,
  onOpenCharacterSheet,
  onResetGame,
  activeQuestCount = 0,
  nearbyNpcName,
}) => {
  const [showConfirmReset, setShowConfirmReset] = useState(false);

  const getDangerBadgeClass = (danger: string) => {
    switch (danger) {
      case 'Safe':
        return 'bg-emerald-950/80 text-emerald-300 border-emerald-700/60';
      case 'Low':
        return 'bg-teal-950/80 text-teal-300 border-teal-700/60';
      case 'Moderate':
        return 'bg-amber-950/80 text-amber-300 border-amber-700/60';
      case 'High':
        return 'bg-orange-950/80 text-orange-300 border-orange-700/60';
      case 'Forbidden':
        return 'bg-rose-950/80 text-rose-300 border-rose-700/60 animate-pulse';
      default:
        return 'bg-zinc-800 text-zinc-300 border-zinc-700';
    }
  };

  const hpPercent = Math.max(0, Math.min(100, Math.round((player.hp / player.maxHp) * 100)));
  const manaPercent = Math.max(0, Math.min(100, Math.round((player.mana / player.maxMana) * 100)));

  return (
    <header className="sticky top-0 z-30 w-full border-b border-emerald-900/40 bg-zinc-950/90 backdrop-blur-md px-3 sm:px-6 py-2.5">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Left: Universe & Location Info */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-emerald-900/40 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.2)]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold tracking-wider uppercase text-emerald-400/90">PARAMECIA</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800/80 text-zinc-400 border border-zinc-700/50">
                  {timeOfDay}
                </span>
              </div>
              <h1 className="text-sm sm:text-base font-bold text-zinc-100 flex items-center gap-2">
                <span>{location.name}</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${getDangerBadgeClass(location.dangerLevel)}`}>
                  {location.dangerLevel}
                </span>
              </h1>
            </div>
          </div>

          {/* Quick Mobile Action Buttons */}
          <div className="flex md:hidden items-center gap-1.5">
            <button
              onClick={() => { audio.playClick(); onOpenRelationships(); }}
              className="p-2 rounded-lg bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800/50 text-rose-300 relative"
              title="Bonds & Relationships"
            >
              <Heart className="w-4 h-4 fill-rose-500/20" />
              {nearbyNpcName && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              )}
            </button>
            <button
              onClick={() => { audio.playClick(); onOpenQuests ? onOpenQuests() : onOpenCodex(); }}
              className="p-2 rounded-lg bg-indigo-950/40 hover:bg-indigo-900/60 border border-indigo-800/50 text-indigo-300 relative"
              title="Quests"
            >
              <Award className="w-4 h-4" />
              {activeQuestCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-indigo-600 text-[10px] flex items-center justify-center text-white font-bold">
                  {activeQuestCount}
                </span>
              )}
            </button>
            <button
              onClick={() => { audio.playClick(); onOpenInventory(); }}
              className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 relative"
              title="Inventory"
            >
              <Backpack className="w-4 h-4" />
              {player.inventory.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-600 text-[10px] flex items-center justify-center text-white font-bold">
                  {player.inventory.length}
                </span>
              )}
            </button>
            <button
              onClick={() => { audio.playClick(); onOpenCharacterSheet(); }}
              className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300"
              title="Character"
            >
              <User className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Center: Player Status Vitals */}
        <div className="flex items-center gap-4 w-full md:w-auto justify-center">
          {/* Health Bar */}
          <div className="flex flex-col gap-1 min-w-[120px] sm:min-w-[150px]">
            <div className="flex items-center justify-between text-[11px] font-medium">
              <span className="flex items-center gap-1 text-rose-400">
                <Heart className="w-3.5 h-3.5 fill-rose-500/20" /> HP
              </span>
              <span className="text-zinc-300 font-mono">{player.hp}/{player.maxHp}</span>
            </div>
            <div className="h-2 w-full bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
              <div 
                className="h-full bg-gradient-to-r from-rose-600 to-rose-400 transition-all duration-300 rounded-full"
                style={{ width: `${hpPercent}%` }}
              />
            </div>
          </div>

          {/* Mana / Resonance Bar */}
          <div className="flex flex-col gap-1 min-w-[120px] sm:min-w-[150px]">
            <div className="flex items-center justify-between text-[11px] font-medium">
              <span className="flex items-center gap-1 text-cyan-400">
                <Droplets className="w-3.5 h-3.5 fill-cyan-500/20" /> Mana
              </span>
              <span className="text-zinc-300 font-mono">{player.mana}/{player.maxMana}</span>
            </div>
            <div className="h-2 w-full bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
              <div 
                className="h-full bg-gradient-to-r from-cyan-600 to-teal-400 transition-all duration-300 rounded-full"
                style={{ width: `${manaPercent}%` }}
              />
            </div>
          </div>

          {/* Coins / Lichen Shards */}
          <div className="hidden lg:flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-950/30 border border-amber-700/40 text-amber-300 text-xs font-mono">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span>{player.gold} Lichen Shards</span>
          </div>
        </div>

        {/* Right: Interactive Panels & Controls */}
        <div className="hidden md:flex items-center gap-2">
          <button
            onClick={() => { audio.playClick(); onOpenRelationships(); }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-950/40 hover:bg-rose-900/60 border border-rose-700/50 hover:border-rose-500 text-rose-200 text-xs font-medium transition shadow-sm relative"
            title="View Bonds, Relationships, and Confessions"
          >
            <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-500/20" />
            <span>Bonds</span>
            {nearbyNpcName && (
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse ml-0.5" title={`${nearbyNpcName} is here`} />
            )}
          </button>

          <button
            onClick={() => { audio.playClick(); onOpenQuests ? onOpenQuests() : onOpenCodex(); }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-950/40 hover:bg-indigo-900/60 border border-indigo-700/50 hover:border-indigo-500 text-indigo-200 text-xs font-medium transition shadow-sm relative"
            title="View Active and Completed Quests"
          >
            <Award className="w-3.5 h-3.5 text-indigo-400" />
            <span>Quests</span>
            {activeQuestCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-indigo-600/80 text-[10px] text-white font-bold ml-0.5">
                {activeQuestCount}
              </span>
            )}
          </button>

          <button
            onClick={() => { audio.playClick(); onOpenCharacterSheet(); }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-emerald-700/50 text-zinc-200 text-xs font-medium transition"
          >
            <User className="w-3.5 h-3.5 text-emerald-400" />
            <span>{player.name} (Lv.{player.level})</span>
          </button>

          <button
            onClick={() => { audio.playClick(); onOpenInventory(); }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-emerald-700/50 text-zinc-200 text-xs font-medium transition relative"
          >
            <Backpack className="w-3.5 h-3.5 text-amber-400" />
            <span>Inventory</span>
            {player.inventory.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-emerald-600/80 text-[10px] text-white font-bold ml-0.5">
                {player.inventory.length}
              </span>
            )}
          </button>

          <button
            onClick={() => { audio.playClick(); onOpenMap(); }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-emerald-700/50 text-zinc-200 text-xs font-medium transition"
          >
            <MapIcon className="w-3.5 h-3.5 text-teal-400" />
            <span>Map</span>
          </button>

          <button
            onClick={() => { audio.playClick(); onOpenCodex(); }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-emerald-700/50 text-zinc-200 text-xs font-medium transition"
          >
            <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
            <span>Codex</span>
          </button>

          <button
            onClick={onToggleSound}
            className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-emerald-400 transition"
            title={soundEnabled ? 'Mute Sound & Ambience' : 'Enable Sound & Ambience'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-zinc-500" />}
          </button>

          <button
            onClick={() => setShowConfirmReset(true)}
            className="p-2 rounded-lg bg-zinc-900 hover:bg-rose-950/40 border border-zinc-800 hover:border-rose-800 text-zinc-400 hover:text-rose-400 transition"
            title="Restart Adventure"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Restart Confirmation Modal */}
      {showConfirmReset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl max-w-md w-full p-6 space-y-4 shadow-2xl text-center">
            <div className="w-12 h-12 rounded-full bg-rose-950/60 border border-rose-700/50 text-rose-400 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-zinc-100">Restart Your Journey in Paramecia?</h3>
            <p className="text-sm text-zinc-400">
              All progress, discovered lore, and current inventory in the Whisperwood will be reset. You can create a new character.
            </p>
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setShowConfirmReset(false)}
                className="flex-1 px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-sm font-medium transition"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowConfirmReset(false);
                  onResetGame();
                }}
                className="flex-1 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold transition"
              >
                Restart Game
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
