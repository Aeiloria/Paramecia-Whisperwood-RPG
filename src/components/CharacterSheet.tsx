import React from 'react';
import { PlayerCharacter, CharacterAttributes } from '../types/game';
import { 
  X, User, Shield, Zap, Sparkles, Heart, Droplets, 
  Award, BookOpen, Compass, Sword, Layers, Backpack, Crosshair,
  Biohazard, Activity, Skull, ShieldCheck
} from 'lucide-react';
import { calculateModifier } from '../utils/dice';
import { audio } from '../utils/audio';

interface CharacterSheetProps {
  player: PlayerCharacter;
  isOpen: boolean;
  onClose: () => void;
  onOpenInventory: () => void;
}

export const CharacterSheet: React.FC<CharacterSheetProps> = ({
  player,
  isOpen,
  onClose,
  onOpenInventory,
}) => {
  if (!isOpen) return null;

  const renderAttributeCard = (
    name: string,
    key: keyof CharacterAttributes,
    description: string,
    icon: React.ReactNode,
    colorClass: string
  ) => {
    const value = player.attributes[key];
    const mod = calculateModifier(value);
    const modStr = mod >= 0 ? `+${mod}` : `${mod}`;

    return (
      <div className="p-3 rounded-xl bg-zinc-900/90 border border-zinc-800 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className={`p-1.5 rounded-lg ${colorClass}`}>{icon}</span>
            <div>
              <h4 className="text-xs font-bold text-zinc-200 uppercase tracking-wide">{name}</h4>
              <p className="text-[10px] text-zinc-400 leading-tight">{description}</p>
            </div>
          </div>
          <div className="text-right font-mono">
            <span className="text-base font-bold text-zinc-100">{value}</span>
            <span className="text-xs font-semibold text-emerald-400 ml-1">({modStr})</span>
          </div>
        </div>
      </div>
    );
  };

  const xpPercent = Math.min(100, Math.round((player.xp / player.nextLevelXp) * 100));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-6 overflow-y-auto">
      <div className="bg-zinc-950 border border-zinc-800 rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-950/80 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-bold text-lg shadow-[0_0_15px_rgba(16,185,129,0.2)]">
              {player.characterClass[0]}
            </div>
            <div>
              <h2 className="text-lg font-bold text-zinc-100 flex items-center gap-2">
                <span>{player.name}</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-700/60">
                  Level {player.level} {player.characterClass}
                </span>
              </h2>
              <p className="text-xs text-zinc-400 font-serif italic">{player.title || 'Traveler of Paramecia'}</p>
            </div>
          </div>

          <button
            onClick={() => { audio.playClick(); onClose(); }}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* XP Progression Bar */}
          <div className="p-3.5 rounded-xl bg-zinc-900/80 border border-zinc-800 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-emerald-400 flex items-center gap-1">
                <Award className="w-4 h-4" /> Experience Progression
              </span>
              <span className="text-zinc-300 font-mono">{player.xp} / {player.nextLevelXp} XP</span>
            </div>
            <div className="h-2.5 w-full bg-zinc-950 rounded-full overflow-hidden border border-zinc-800">
              <div 
                className="h-full bg-gradient-to-r from-emerald-600 to-teal-400 rounded-full transition-all duration-300"
                style={{ width: `${xpPercent}%` }}
              />
            </div>
          </div>

          {/* Vitals Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800 text-center">
              <div className="text-xs text-rose-400 font-medium flex items-center justify-center gap-1">
                <Heart className="w-3.5 h-3.5" /> Hit Points
              </div>
              <p className="text-lg font-bold font-mono text-zinc-100 mt-1">{player.hp}/{player.maxHp}</p>
            </div>

            <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800 text-center">
              <div className="text-xs text-cyan-400 font-medium flex items-center justify-center gap-1">
                <Droplets className="w-3.5 h-3.5" /> Mana Energy
              </div>
              <p className="text-lg font-bold font-mono text-zinc-100 mt-1">{player.mana}/{player.maxMana}</p>
            </div>

            <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800 text-center">
              <div className="text-xs text-teal-400 font-medium flex items-center justify-center gap-1">
                <Shield className="w-3.5 h-3.5" /> Armor Class
              </div>
              <p className="text-lg font-bold font-mono text-zinc-100 mt-1">{player.armorClass}</p>
            </div>

            <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800 text-center">
              <div className="text-xs text-amber-400 font-medium flex items-center justify-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Spore Affinity
              </div>
              <p className="text-lg font-bold font-mono text-zinc-100 mt-1">{player.sporeAffinity}%</p>
            </div>
          </div>

          {/* Active Status Effects / Conditions */}
          <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-emerald-400" /> Active Conditions & Boons
              </span>
              <span className="text-[11px] font-mono text-zinc-500">
                {player.activeEffects?.length || 0} active
              </span>
            </div>
            {player.activeEffects && player.activeEffects.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {player.activeEffects.map((eff) => (
                  <div
                    key={eff.id}
                    className={`p-2 rounded-lg border text-xs flex items-start gap-2 ${
                      eff.name === 'Blessed'
                        ? 'bg-amber-950/60 border-amber-500/70 text-amber-200'
                        : eff.name === 'Poisoned'
                        ? 'bg-rose-950/60 border-rose-500/70 text-rose-200 animate-pulse'
                        : 'bg-zinc-800/80 border-zinc-700 text-zinc-200'
                    }`}
                  >
                    <div className="p-1 rounded bg-black/40 mt-0.5">
                      {eff.name === 'Poisoned' ? (
                        <Biohazard className="w-4 h-4 text-emerald-400" />
                      ) : eff.name === 'Blessed' ? (
                        <Sparkles className="w-4 h-4 text-amber-300" />
                      ) : eff.type === 'debuff' ? (
                        <Skull className="w-4 h-4 text-rose-400" />
                      ) : (
                        <ShieldCheck className="w-4 h-4 text-teal-400" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-bold">{eff.name}</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/50 text-zinc-300">
                          {eff.duration} rds left
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-400 mt-0.5">{eff.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-zinc-500 italic">No active burdens, blights, or blessings affecting you.</p>
            )}
          </div>

          {/* Core Attributes */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Core Attributes</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {renderAttributeCard('Vigor', 'vigor', 'Physical power & health', <Heart className="w-4 h-4 text-rose-400" />, 'bg-rose-950/60 text-rose-400')}
              {renderAttributeCard('Agility', 'agility', 'Reflexes, stealth & speed', <Crosshair className="w-4 h-4 text-amber-400" />, 'bg-amber-950/60 text-amber-400')}
              {renderAttributeCard('Resonance', 'resonance', 'Cytoplasmic magic & spores', <Zap className="w-4 h-4 text-cyan-400" />, 'bg-cyan-950/60 text-cyan-400')}
              {renderAttributeCard('Insight', 'insight', 'Perception & lore deciphering', <BookOpen className="w-4 h-4 text-indigo-400" />, 'bg-indigo-950/60 text-indigo-400')}
              {renderAttributeCard('Cunning', 'cunning', 'Tactics, persuasion & wits', <Compass className="w-4 h-4 text-teal-400" />, 'bg-teal-950/60 text-teal-400')}
            </div>
          </div>

          {/* Equipped Gear Section */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Equipped Gear</h3>
              <button
                onClick={() => {
                  audio.playClick();
                  onClose();
                  onOpenInventory();
                }}
                className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-medium"
              >
                <Backpack className="w-3.5 h-3.5" /> Open Inventory
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800 flex items-center gap-3">
                <Sword className="w-5 h-5 text-emerald-400 shrink-0" />
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] text-zinc-400 uppercase font-semibold">Main Hand</span>
                  <p className="text-xs font-bold text-zinc-200 truncate">
                    {player.equipment.mainHand?.name || 'Unarmed'}
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800 flex items-center gap-3">
                <Shield className="w-5 h-5 text-teal-400 shrink-0" />
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] text-zinc-400 uppercase font-semibold">Armor</span>
                  <p className="text-xs font-bold text-zinc-200 truncate">
                    {player.equipment.armor?.name || 'Simple Garments'}
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-indigo-400 shrink-0" />
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] text-zinc-400 uppercase font-semibold">Relic</span>
                  <p className="text-xs font-bold text-zinc-200 truncate">
                    {player.equipment.relic?.name || 'None'}
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800 flex items-center gap-3">
                <Layers className="w-5 h-5 text-amber-400 shrink-0" />
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] text-zinc-400 uppercase font-semibold">Trinket</span>
                  <p className="text-xs font-bold text-zinc-200 truncate">
                    {player.equipment.trinket?.name || 'None'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Backstory */}
          <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-1.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400">Backstory & Origin</h3>
            <p className="text-xs text-zinc-300 font-serif leading-relaxed italic">
              {player.backstory}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
