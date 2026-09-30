import React, { useState } from 'react';
import { Item, PlayerCharacter } from '../types/game';
import { 
  X, Backpack, Sword, Shield, FlaskRound, Sparkles, 
  Trash2, Check, HelpCircle, Hammer, Info
} from 'lucide-react';
import { audio } from '../utils/audio';

interface InventoryModalProps {
  player: PlayerCharacter;
  isOpen: boolean;
  onClose: () => void;
  onEquipItem: (item: Item) => void;
  onUseItem: (item: Item) => void;
  onDropItem: (itemId: string) => void;
  onInspectItem: (item: Item) => Promise<string>;
}

export const InventoryModal: React.FC<InventoryModalProps> = ({
  player,
  isOpen,
  onClose,
  onEquipItem,
  onUseItem,
  onDropItem,
  onInspectItem,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'weapon' | 'armor' | 'consumable' | 'relic' | 'crafting'>('all');
  const [inspectingItem, setInspectingItem] = useState<Item | null>(null);
  const [loreAnalysis, setLoreAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  if (!isOpen) return null;

  const filteredItems = player.inventory.filter((item) => {
    if (selectedCategory === 'all') return true;
    if (selectedCategory === 'crafting') return item.type === 'material' || item.type === 'relic';
    return item.type === selectedCategory;
  });

  const handleInspect = async (item: Item) => {
    audio.playClick();
    setInspectingItem(item);
    setLoreAnalysis(null);
    setIsAnalyzing(true);
    try {
      const result = await onInspectItem(item);
      setLoreAnalysis(result);
    } catch {
      setLoreAnalysis('The cellular patterns of this relic refuse to reveal their secrets.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getRarityBadge = (rarity: Item['rarity']) => {
    switch (rarity) {
      case 'common':
        return <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700">Common</span>;
      case 'uncommon':
        return <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-700/60 font-medium">Uncommon</span>;
      case 'rare':
        return <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-950/80 text-cyan-300 border border-cyan-700/60 font-medium">Rare</span>;
      case 'eldritch':
        return <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-950/80 text-purple-300 border border-purple-700/60 font-bold">Eldritch</span>;
      case 'mythic':
        return <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-950/80 text-amber-300 border border-amber-500/80 font-bold animate-pulse">Mythic</span>;
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-6 overflow-y-auto">
      <div className="bg-zinc-950 border border-zinc-800 rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/60">
          <div className="flex items-center gap-2.5">
            <Backpack className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-zinc-100">Inventory & Foraged Relics</h2>
            <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400 font-mono">
              {player.inventory.length} items
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-amber-300 bg-amber-950/40 border border-amber-700/50 px-2.5 py-1 rounded-lg">
              {player.gold} Lichen Shards
            </span>
            <button
              onClick={() => { audio.playClick(); onClose(); }}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 px-5 py-2.5 border-b border-zinc-800/80 bg-zinc-900/40 overflow-x-auto text-xs">
          <button
            onClick={() => { audio.playClick(); setSelectedCategory('all'); }}
            className={`px-3 py-1.5 rounded-lg transition font-medium ${selectedCategory === 'all' ? 'bg-emerald-600 text-white shadow-sm' : 'text-zinc-400 hover:bg-zinc-800'}`}
          >
            All Items
          </button>
          <button
            onClick={() => { audio.playClick(); setSelectedCategory('weapon'); }}
            className={`px-3 py-1.5 rounded-lg transition font-medium ${selectedCategory === 'weapon' ? 'bg-emerald-600 text-white shadow-sm' : 'text-zinc-400 hover:bg-zinc-800'}`}
          >
            Weapons
          </button>
          <button
            onClick={() => { audio.playClick(); setSelectedCategory('armor'); }}
            className={`px-3 py-1.5 rounded-lg transition font-medium ${selectedCategory === 'armor' ? 'bg-emerald-600 text-white shadow-sm' : 'text-zinc-400 hover:bg-zinc-800'}`}
          >
            Armor
          </button>
          <button
            onClick={() => { audio.playClick(); setSelectedCategory('consumable'); }}
            className={`px-3 py-1.5 rounded-lg transition font-medium ${selectedCategory === 'consumable' ? 'bg-emerald-600 text-white shadow-sm' : 'text-zinc-400 hover:bg-zinc-800'}`}
          >
            Consumables
          </button>
          <button
            onClick={() => { audio.playClick(); setSelectedCategory('relic'); }}
            className={`px-3 py-1.5 rounded-lg transition font-medium ${selectedCategory === 'relic' ? 'bg-emerald-600 text-white shadow-sm' : 'text-zinc-400 hover:bg-zinc-800'}`}
          >
            Relics & Trinkets
          </button>
        </div>

        {/* Items Grid */}
        <div className="flex-1 overflow-y-auto p-5">
          {filteredItems.length === 0 ? (
            <div className="text-center py-12 space-y-3 text-zinc-500">
              <Backpack className="w-12 h-12 mx-auto text-zinc-600 stroke-[1.5]" />
              <p className="text-sm font-serif">No items found in this section of your pack.</p>
              <p className="text-xs">Explore the Whisperwood to forage for mushrooms, relics, and weapons.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredItems.map((item) => {
                const isEquipped = item.isEquipped;
                return (
                  <div
                    key={item.id}
                    className={`p-4 rounded-xl border flex flex-col justify-between transition ${
                      isEquipped
                        ? 'bg-emerald-950/20 border-emerald-600/60 shadow-[0_0_12px_rgba(16,185,129,0.1)]'
                        : 'bg-zinc-900/80 border-zinc-800 hover:border-zinc-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="p-1.5 rounded-lg bg-zinc-800 text-emerald-400">
                            {item.type === 'weapon' ? <Sword className="w-4 h-4" /> : item.type === 'armor' ? <Shield className="w-4 h-4" /> : <FlaskRound className="w-4 h-4" />}
                          </span>
                          <div>
                            <h4 className="text-sm font-bold text-zinc-100 flex items-center gap-1.5">
                              {item.name}
                              {item.quantity && item.quantity > 1 && (
                                <span className="text-xs text-zinc-400 font-mono">x{item.quantity}</span>
                              )}
                            </h4>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              {getRarityBadge(item.rarity)}
                              <span className="text-[10px] text-zinc-400 capitalize">{item.type}</span>
                            </div>
                          </div>
                        </div>

                        {isEquipped && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-600/90 text-white font-bold flex items-center gap-1">
                            <Check className="w-3 h-3" /> Equipped
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-zinc-300 font-serif line-clamp-2 mt-2 leading-relaxed">
                        {item.description}
                      </p>

                      {/* Stat/Effect badges */}
                      {item.effects && (
                        <div className="flex flex-wrap gap-1.5 mt-2.5">
                          {item.effects.damage && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-950/60 text-rose-300 border border-rose-800/50 font-mono">
                              +{item.effects.damage} DMG
                            </span>
                          )}
                          {item.effects.armorClassBonus && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-teal-950/60 text-teal-300 border border-teal-800/50 font-mono">
                              +{item.effects.armorClassBonus} AC
                            </span>
                          )}
                          {item.effects.healHp && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-950/60 text-emerald-300 border border-emerald-800/50 font-mono">
                              Heals {item.effects.healHp} HP
                            </span>
                          )}
                          {item.effects.restoreMana && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-950/60 text-cyan-300 border border-cyan-800/50 font-mono">
                              Restores {item.effects.restoreMana} Mana
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-zinc-800/60">
                      <button
                        onClick={() => handleInspect(item)}
                        className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-medium transition"
                      >
                        <Sparkles className="w-3.5 h-3.5" /> Lorekeeper Inspect
                      </button>

                      <div className="flex items-center gap-1.5">
                        {item.type === 'consumable' ? (
                          <button
                            onClick={() => {
                              audio.playSpellCast();
                              onUseItem(item);
                            }}
                            className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition"
                          >
                            Use Item
                          </button>
                        ) : (item.type === 'weapon' || item.type === 'armor' || item.type === 'relic') ? (
                          <button
                            onClick={() => {
                              audio.playClick();
                              onEquipItem(item);
                            }}
                            className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                              isEquipped
                                ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300'
                                : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                            }`}
                          >
                            {isEquipped ? 'Unequip' : 'Equip'}
                          </button>
                        ) : null}

                        {!isEquipped && (
                          <button
                            onClick={() => {
                              audio.playClick();
                              onDropItem(item.id);
                            }}
                            className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-zinc-800 transition"
                            title="Discard Item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* AI Lorekeeper Inspection Drawer */}
        {inspectingItem && (
          <div className="border-t border-zinc-800 bg-zinc-900 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-indigo-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <span>Deep Lore Analysis: {inspectingItem.name}</span>
              </h3>
              <button
                onClick={() => setInspectingItem(null)}
                className="text-xs text-zinc-400 hover:text-zinc-100"
              >
                Close Analysis
              </button>
            </div>

            {isAnalyzing ? (
              <div className="flex items-center gap-2.5 text-xs text-zinc-400 animate-pulse">
                <Sparkles className="w-4 h-4 text-indigo-400 animate-spin" />
                <span>Consulting the ancient cellular records of Paramecia...</span>
              </div>
            ) : (
              <p className="text-xs text-zinc-200 font-serif leading-relaxed italic bg-zinc-950/80 p-3.5 rounded-xl border border-zinc-800">
                {loreAnalysis || inspectingItem.description}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
