import React, { useState } from 'react';
import { CharacterClass, PlayerCharacter } from '../types/game';
import { CLASS_ARCHETYPES } from '../data/parameciaLore';
import { 
  Sparkles, Shield, Compass, Atom, Scroll, 
  Heart, Zap, BookOpen, Crosshair, ArrowRight, UserCheck
} from 'lucide-react';
import { audio } from '../utils/audio';

interface CharacterCreationProps {
  onComplete: (character: PlayerCharacter) => void;
}

const BOONS = [
  {
    id: 'boon_spores',
    name: 'Resonant Glowcap Spores',
    desc: 'Start with +10 Mana and +10% higher Spore Affinity.',
  },
  {
    id: 'boon_armor',
    name: 'Hardened Ironwood Ring',
    desc: 'Start with +5 Max HP and +1 Armor Class.',
  },
  {
    id: 'boon_coin',
    name: 'Merchant’s Lichen Pouch',
    desc: 'Start with 45 additional Lichen Shard currency.',
  },
];

export const CharacterCreation: React.FC<CharacterCreationProps> = ({ onComplete }) => {
  const [name, setName] = useState('Vaelen');
  const [selectedClass, setSelectedClass] = useState<CharacterClass>('Sporeweaver');
  const [selectedBoon, setSelectedBoon] = useState<string>('boon_spores');
  const [backstory, setBackstory] = useState(
    'A lone traveler drawn into the misty Whisperwood by recurring dreams of a pulsating emerald nucleus at the forest heart.'
  );

  const archetype = CLASS_ARCHETYPES[selectedClass];

  const getClassIcon = (cls: CharacterClass) => {
    switch (cls) {
      case 'Sporeweaver': return <Sparkles className="w-5 h-5" />;
      case 'Barkwarden': return <Shield className="w-5 h-5" />;
      case 'Mist-Stalker': return <Crosshair className="w-5 h-5" />;
      case 'Cellular Arcanist': return <Atom className="w-5 h-5" />;
      case 'Relic Forager': return <Scroll className="w-5 h-5" />;
    }
  };

  const handleStartAdventure = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    audio.playSpellCast();

    let bonusHp = 0;
    let bonusMana = 0;
    let bonusGold = 25;
    let bonusAc = 0;
    let sporeAffinity = 15;

    if (selectedBoon === 'boon_spores') {
      bonusMana += 10;
      sporeAffinity += 10;
    } else if (selectedBoon === 'boon_armor') {
      bonusHp += 5;
      bonusAc += 1;
    } else if (selectedBoon === 'boon_coin') {
      bonusGold += 45;
    }

    const newPlayer: PlayerCharacter = {
      name: name.trim(),
      characterClass: selectedClass,
      title: archetype.tagline,
      level: 1,
      xp: 0,
      nextLevelXp: 100,
      hp: archetype.startingHp + bonusHp,
      maxHp: archetype.startingHp + bonusHp,
      mana: archetype.startingMana + bonusMana,
      maxMana: archetype.startingMana + bonusMana,
      sporeAffinity,
      armorClass: 10 + bonusAc + (archetype.startingEquipment.armor.effects?.armorClassBonus || 0),
      gold: bonusGold,
      attributes: { ...archetype.baseAttributes },
      equipment: {
        mainHand: archetype.startingEquipment.mainHand,
        armor: archetype.startingEquipment.armor,
        relic: archetype.startingEquipment.relic,
      },
      inventory: [
        archetype.startingEquipment.mainHand,
        archetype.startingEquipment.armor,
        ...(archetype.startingEquipment.relic ? [archetype.startingEquipment.relic] : []),
        ...archetype.startingEquipment.consumables,
      ],
      activeEffects: [],
      backstory,
      avatarIcon: archetype.avatarIcon,
    };

    onComplete(newPlayer);
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4 sm:p-6 bg-[radial-gradient(#1f2937_1px,transparent_1px)] [background-size:18px_18px]">
      <div className="max-w-3xl w-full bg-zinc-900/90 border border-emerald-900/50 rounded-3xl p-6 sm:p-8 shadow-[0_0_60px_rgba(16,185,129,0.1)] space-y-6">
        {/* Title & Lore Welcome */}
        <div className="text-center space-y-2 border-b border-zinc-800 pb-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-700/60 text-emerald-400 text-xs font-semibold uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5" /> Homebrew RPG Universe
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-100 font-serif tracking-tight">
            PARAMECIA: Chronicles of Whisperwood
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-xl mx-auto font-serif leading-relaxed">
            Create your traveler and descend beneath the murmuring canopy of the Whisperwood, where trees whisper ancient truths and bio-arcane spores shape destiny.
          </p>
        </div>

        <form onSubmit={handleStartAdventure} className="space-y-6">
          {/* Name Input */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300">
              Traveler&rsquo;s Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Vaelen the Glade-Touched"
              className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-sm text-zinc-100 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-serif"
            />
          </div>

          {/* Class Archetypes Selector */}
          <div className="space-y-2.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300">
              Choose Origin Archetype
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {(Object.keys(CLASS_ARCHETYPES) as CharacterClass[]).map((cls) => {
                const isSelected = selectedClass === cls;
                const info = CLASS_ARCHETYPES[cls];
                return (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => { audio.playClick(); setSelectedClass(cls); }}
                    className={`p-3.5 rounded-2xl border text-left flex flex-col justify-between transition duration-200 ${
                      isSelected
                        ? 'bg-emerald-950/60 border-emerald-500 text-emerald-200 shadow-[0_0_20px_rgba(16,185,129,0.2)] scale-[1.02]'
                        : 'bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:bg-zinc-850'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className={`p-2 rounded-xl ${isSelected ? 'bg-emerald-600 text-white' : 'bg-zinc-800 text-zinc-400'}`}>
                          {getClassIcon(cls)}
                        </span>
                        {isSelected && <span className="text-[10px] font-bold text-emerald-400 uppercase">Selected</span>}
                      </div>
                      <h3 className="text-sm font-bold text-zinc-100">{info.name}</h3>
                      <p className="text-[11px] text-zinc-400 font-serif line-clamp-2 mt-1">{info.tagline}</p>
                    </div>

                    <div className="mt-3 pt-2 border-t border-zinc-800/80 flex items-center justify-between text-[10px] font-mono text-zinc-400">
                      <span>HP: {info.startingHp}</span>
                      <span>MP: {info.startingMana}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Archetype Details Card */}
          <div className="p-4 rounded-2xl bg-zinc-950/80 border border-zinc-800 space-y-3">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
              <h3 className="text-sm font-bold text-emerald-400 flex items-center gap-2">
                {getClassIcon(selectedClass)} {archetype.name} Attributes & Gear
              </h3>
              <span className="text-xs text-zinc-400 font-serif italic">{archetype.tagline}</span>
            </div>

            <p className="text-xs text-zinc-300 font-serif leading-relaxed">
              {archetype.description}
            </p>

            {/* Base Attributes Chips */}
            <div className="grid grid-cols-5 gap-2 text-center text-xs font-mono">
              <div className="p-2 rounded-lg bg-zinc-900 border border-zinc-800">
                <span className="text-[10px] text-zinc-500 block">VIG</span>
                <span className="font-bold text-rose-400">{archetype.baseAttributes.vigor}</span>
              </div>
              <div className="p-2 rounded-lg bg-zinc-900 border border-zinc-800">
                <span className="text-[10px] text-zinc-500 block">AGI</span>
                <span className="font-bold text-amber-400">{archetype.baseAttributes.agility}</span>
              </div>
              <div className="p-2 rounded-lg bg-zinc-900 border border-zinc-800">
                <span className="text-[10px] text-zinc-500 block">RES</span>
                <span className="font-bold text-cyan-400">{archetype.baseAttributes.resonance}</span>
              </div>
              <div className="p-2 rounded-lg bg-zinc-900 border border-zinc-800">
                <span className="text-[10px] text-zinc-500 block">INS</span>
                <span className="font-bold text-indigo-400">{archetype.baseAttributes.insight}</span>
              </div>
              <div className="p-2 rounded-lg bg-zinc-900 border border-zinc-800">
                <span className="text-[10px] text-zinc-500 block">CUN</span>
                <span className="font-bold text-teal-400">{archetype.baseAttributes.cunning}</span>
              </div>
            </div>
          </div>

          {/* Starting Boon */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300">
              Select Starting Boon
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {BOONS.map((boon) => {
                const isSelected = selectedBoon === boon.id;
                return (
                  <button
                    key={boon.id}
                    type="button"
                    onClick={() => { audio.playClick(); setSelectedBoon(boon.id); }}
                    className={`p-3 rounded-xl border text-left transition text-xs ${
                      isSelected
                        ? 'bg-emerald-950/60 border-emerald-500 text-emerald-200'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                    }`}
                  >
                    <div className="font-bold text-zinc-100 mb-0.5">{boon.name}</div>
                    <p className="text-[11px] text-zinc-400 font-serif leading-snug">{boon.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-sm flex items-center justify-center gap-2 transition shadow-lg hover:shadow-[0_0_25px_rgba(16,185,129,0.4)]"
          >
            <span>Enter the Whisperwood of Paramecia</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
