import React, { useState } from 'react';
import { NPC, PlayerCharacter, Item, Quest } from '../types/game';
import { 
  X, Heart, Gift, MessageSquare, Sparkles, MapPin, 
  ShieldCheck, Lock, CheckCircle2, ChevronRight, Award, 
  BookOpen, Compass
} from 'lucide-react';
import { audio } from '../utils/audio';
import confetti from 'canvas-confetti';

interface RelationshipModalProps {
  npcs: Record<string, NPC>;
  player: PlayerCharacter;
  activeQuests: Quest[];
  currentLocationId: string;
  selectedNpcId?: string;
  isOpen: boolean;
  onClose: () => void;
  onUpdateAffinity: (npcId: string, amount: number, reason: string) => void;
  onGiftItem: (npcId: string, item: Item) => void;
  onStartDialogueTopic: (npcId: string, topic: string) => void;
}

export const RelationshipModal: React.FC<RelationshipModalProps> = ({
  npcs,
  player,
  activeQuests,
  currentLocationId,
  selectedNpcId,
  isOpen,
  onClose,
  onUpdateAffinity,
  onGiftItem,
  onStartDialogueTopic,
}) => {
  const npcList: NPC[] = Object.values(npcs);
  const [activeNpcId, setActiveNpcId] = useState<string>(
    selectedNpcId || npcList.find(n => n.locationId === currentLocationId)?.id || npcList[0]?.id || 'valira'
  );
  const [activeTab, setActiveTab] = useState<'dialogue' | 'gift' | 'secrets'>('dialogue');
  const [lastFeedback, setLastFeedback] = useState<string | null>(null);

  if (!isOpen) return null;

  const currentNpc = npcs[activeNpcId] || npcList[0];

  const getStatusBadge = (status: NPC['relationshipStatus']) => {
    switch (status) {
      case 'Bonded Kin':
        return 'bg-purple-950/80 text-purple-300 border-purple-600/70 shadow-[0_0_10px_rgba(168,85,247,0.3)]';
      case 'Respected Ally':
        return 'bg-emerald-950/80 text-emerald-300 border-emerald-600/70';
      case 'Trusted Confidant':
        return 'bg-teal-950/80 text-teal-300 border-teal-600/70';
      case 'Curious Ally':
        return 'bg-cyan-950/80 text-cyan-300 border-cyan-600/70';
      case 'Acquaintance':
        return 'bg-amber-950/80 text-amber-300 border-amber-600/70';
      default:
        return 'bg-zinc-800 text-zinc-400 border-zinc-700';
    }
  };

  const getAvatarIcon = (avatarName: string) => {
    switch (avatarName) {
      case 'Compass':
        return <Compass className="w-6 h-6 text-teal-400" />;
      case 'BookOpen':
        return <BookOpen className="w-6 h-6 text-cyan-400" />;
      case 'Flower2':
        return <Sparkles className="w-6 h-6 text-pink-400" />;
      case 'Heart':
        return <Heart className="w-6 h-6 text-rose-400 fill-rose-500/20" />;
      default:
        return <Sparkles className="w-6 h-6 text-emerald-400" />;
    }
  };

  const isHereWithPlayer = currentNpc.locationId === currentLocationId;

  // Giftable items in player inventory
  const giftableItems = player.inventory.filter(
    i => i.type === 'consumable' || i.type === 'relic' || i.type === 'trinket' || i.type === 'material'
  );

  const handleSendGift = (item: Item) => {
    audio.playLoot();
    onGiftItem(currentNpc.id, item);
    const isFavorite = currentNpc.favoriteGifts.some(fav => 
      item.name.toLowerCase().includes(fav.toLowerCase()) || fav.toLowerCase().includes(item.name.toLowerCase())
    );
    const gain = isFavorite ? 18 : 10;
    setLastFeedback(`Gifted ${item.name}! +${gain} Affinity with ${currentNpc.name}`);
    setTimeout(() => setLastFeedback(null), 4000);
  };

  const handleDialogueChoice = (topicText: string, gain: number) => {
    audio.playSuccess();
    onStartDialogueTopic(currentNpc.id, topicText);
    onUpdateAffinity(currentNpc.id, gain, `Shared conversation: "${topicText}"`);
    setLastFeedback(`Deepened understanding: +${gain} Affinity`);
    setTimeout(() => setLastFeedback(null), 4000);
  };

  // Associated active quests for this NPC
  const npcQuests = activeQuests.filter(q => q.giverId === currentNpc.id || q.giver.includes(currentNpc.name.split(' ')[0]));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-3 sm:p-6 overflow-y-auto">
      <div className="bg-zinc-950 border border-emerald-900/50 rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-zinc-800/80 flex items-center justify-between bg-zinc-900/60">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-rose-950/60 border border-rose-600/40 flex items-center justify-center text-rose-400">
              <Heart className="w-4 h-4 fill-rose-500/20" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-zinc-100 flex items-center gap-2">
                <span>Paramecia Bonds & Kin</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800/50 font-normal">
                  Relationship Network
                </span>
              </h2>
              <p className="text-xs text-zinc-400">Foster trust, empathy, and mutual understanding with the inhabitants of Whisperwood</p>
            </div>
          </div>

          <button
            onClick={() => { audio.playClick(); onClose(); }}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main Content Layout: NPC Sidebar + Profile/Interaction Panel */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          
          {/* Left NPC Sidebar */}
          <div className="w-full md:w-64 border-b md:border-b-0 md:border-r border-zinc-800/80 bg-zinc-900/30 p-3 overflow-y-auto space-y-2">
            <div className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider px-2 py-1">
              Characters ({npcList.length})
            </div>

            {npcList.map((npc) => {
              const isSelected = npc.id === currentNpc.id;
              const isPresent = npc.locationId === currentLocationId;
              const percent = Math.min(100, Math.round((npc.affinity / npc.maxAffinity) * 100));

              return (
                <button
                  key={npc.id}
                  onClick={() => {
                    audio.playClick();
                    setActiveNpcId(npc.id);
                  }}
                  className={`w-full text-left p-2.5 rounded-xl border transition flex items-center gap-3 ${
                    isSelected 
                      ? 'bg-emerald-950/40 border-emerald-500/50 shadow-[0_0_12px_rgba(16,185,129,0.15)]' 
                      : 'bg-zinc-900/40 border-zinc-800/60 hover:bg-zinc-900 hover:border-zinc-700'
                  }`}
                >
                  <div className="w-10 h-10 rounded-lg bg-zinc-900 border border-zinc-700/60 flex items-center justify-center flex-shrink-0">
                    {getAvatarIcon(npc.avatar)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold text-zinc-200 truncate">{npc.name.split(' ')[0]}</span>
                      {isPresent && (
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-900/70 text-emerald-300 border border-emerald-700/50 font-mono">
                          Here
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-zinc-400 truncate">{npc.relationshipStatus}</div>

                    {/* Mini affinity bar */}
                    <div className="w-full h-1 bg-zinc-800 rounded-full mt-1.5 overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-rose-500 to-emerald-400 rounded-full transition-all duration-300"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Detail & Interaction View */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
            
            {/* Feedback Banner */}
            {lastFeedback && (
              <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-500/60 text-emerald-300 text-xs font-semibold flex items-center gap-2 animate-pulse">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span>{lastFeedback}</span>
              </div>
            )}

            {/* NPC Profile Header Card */}
            <div className="p-4 rounded-xl bg-zinc-900/70 border border-zinc-800 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-emerald-950/60 border border-emerald-600/40 flex items-center justify-center text-emerald-400 shadow-md">
                    {getAvatarIcon(currentNpc.avatar)}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-zinc-100 flex items-center gap-2">
                      <span>{currentNpc.name}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${getStatusBadge(currentNpc.relationshipStatus)}`}>
                        {currentNpc.relationshipStatus}
                      </span>
                    </h3>
                    <p className="text-xs text-emerald-400/80 font-serif">{currentNpc.title}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-zinc-400 bg-zinc-950 px-3 py-1.5 rounded-lg border border-zinc-800">
                  <MapPin className="w-3.5 h-3.5 text-zinc-500" />
                  <span>Stationed: <strong className="text-zinc-200">{currentNpc.locationId.replace('_', ' ')}</strong></span>
                </div>
              </div>

              {/* Bio & Communion Whisper */}
              <p className="text-xs text-zinc-300 leading-relaxed font-serif">
                {currentNpc.bio}
              </p>

              <blockquote className="border-l-2 border-emerald-500/50 pl-3 py-1 text-xs text-emerald-300/90 italic bg-emerald-950/20 rounded-r">
                {currentNpc.greeting}
              </blockquote>

              {/* Affinity Progress Meter */}
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 text-zinc-300 font-medium">
                    <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-500/20" />
                    Affinity & Trust
                  </span>
                  <span className="font-mono text-zinc-200">
                    {currentNpc.affinity} / {currentNpc.maxAffinity} pts
                  </span>
                </div>
                <div className="w-full h-2.5 bg-zinc-950 rounded-full overflow-hidden border border-zinc-800">
                  <div 
                    className="h-full bg-gradient-to-r from-rose-500 via-pink-500 to-emerald-400 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, Math.round((currentNpc.affinity / currentNpc.maxAffinity) * 100))}%` }}
                  />
                </div>
              </div>

              {/* Personality traits */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {currentNpc.personality.map((trait, idx) => (
                  <span key={idx} className="text-[10px] px-2 py-0.5 rounded-md bg-zinc-800/80 text-zinc-300 border border-zinc-700/50">
                    {trait}
                  </span>
                ))}
              </div>

              {/* Unlocked Perk */}
              {currentNpc.unlockedPerk && (
                <div className="p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-800/40 text-[11px] text-emerald-300 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span><strong>Bond Perk:</strong> {currentNpc.unlockedPerk}</span>
                </div>
              )}
            </div>

            {/* Interaction Sub-tabs */}
            <div className="flex items-center gap-2 border-b border-zinc-800 pb-2">
              <button
                onClick={() => { audio.playClick(); setActiveTab('dialogue'); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  activeTab === 'dialogue' ? 'bg-emerald-600 text-white' : 'text-zinc-400 hover:bg-zinc-800'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Conversation & Communion</span>
              </button>

              <button
                onClick={() => { audio.playClick(); setActiveTab('gift'); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  activeTab === 'gift' ? 'bg-emerald-600 text-white' : 'text-zinc-400 hover:bg-zinc-800'
                }`}
              >
                <Gift className="w-3.5 h-3.5" />
                <span>Offer Gift</span>
              </button>

              <button
                onClick={() => { audio.playClick(); setActiveTab('secrets'); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  activeTab === 'secrets' ? 'bg-emerald-600 text-white' : 'text-zinc-400 hover:bg-zinc-800'
                }`}
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Unspoken Lore & Secrets</span>
              </button>
            </div>

            {/* Tab 1: Dialogue & Communion */}
            {activeTab === 'dialogue' && (
              <div className="space-y-3">
                <div className="text-xs text-zinc-400">
                  Select a topic or empathic gesture to share with <span className="text-zinc-200 font-semibold">{currentNpc.name}</span>:
                </div>

                <div className="grid grid-cols-1 gap-2.5">
                  <button
                    onClick={() => handleDialogueChoice(`Inquire about how ${currentNpc.name} first arrived in Whisperwood`, 6)}
                    className="p-3 rounded-xl bg-zinc-900 hover:bg-zinc-800/80 border border-zinc-800 hover:border-emerald-600/50 text-left transition flex items-start justify-between group"
                  >
                    <div className="space-y-1">
                      <div className="text-xs font-bold text-zinc-200 group-hover:text-emerald-300 transition">
                        Ask about their personal origins in Paramecia
                      </div>
                      <p className="text-[11px] text-zinc-400 font-serif">
                        Learn about their early apprenticeship, cellular discoveries, and connection to the woods.
                      </p>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800/50 ml-2 flex-shrink-0">
                      +6 Affinity
                    </span>
                  </button>

                  <button
                    onClick={() => handleDialogueChoice(`Share an empathic observation about the burden ${currentNpc.name} carries`, 10)}
                    className="p-3 rounded-xl bg-zinc-900 hover:bg-zinc-800/80 border border-zinc-800 hover:border-emerald-600/50 text-left transition flex items-start justify-between group"
                  >
                    <div className="space-y-1">
                      <div className="text-xs font-bold text-zinc-200 group-hover:text-emerald-300 transition">
                        Offer genuine comfort regarding their unspoken sorrows
                      </div>
                      <p className="text-[11px] text-zinc-400 font-serif">
                        Acknowledge the heavy grief or fatigue they conceal beneath their composed manner.
                      </p>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-800/50 ml-2 flex-shrink-0">
                      +10 Affinity
                    </span>
                  </button>

                  <button
                    onClick={() => handleDialogueChoice(`Commune in quiet mycorrhizal meditation with ${currentNpc.name}`, 8)}
                    className="p-3 rounded-xl bg-zinc-900 hover:bg-zinc-800/80 border border-zinc-800 hover:border-emerald-600/50 text-left transition flex items-start justify-between group"
                  >
                    <div className="space-y-1">
                      <div className="text-xs font-bold text-zinc-200 group-hover:text-emerald-300 transition">
                        Close your eyes and breathe together with the cellular pulse
                      </div>
                      <p className="text-[11px] text-zinc-400 font-serif">
                        Tune your bio-electric frequencies into mutual peace, letting words dissolve.
                      </p>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800/50 ml-2 flex-shrink-0">
                      +8 Affinity
                    </span>
                  </button>
                </div>

                {/* Quests from this NPC */}
                {npcQuests.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-zinc-800 space-y-2">
                    <div className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5" />
                      <span>Associated Quests</span>
                    </div>
                    {npcQuests.map(q => (
                      <div key={q.id} className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-between text-xs">
                        <div>
                          <div className="font-bold text-zinc-200">{q.title}</div>
                          <div className="text-[11px] text-zinc-400 font-serif">{q.objective}</div>
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-700/50">
                          Stage {q.currentStage}/{q.totalStages}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Tab 2: Gift Giving */}
            {activeTab === 'gift' && (
              <div className="space-y-4">
                <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-1 text-xs">
                  <span className="font-semibold text-zinc-200">Appreciated Gifts for {currentNpc.name}:</span>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {currentNpc.favoriteGifts.map((fav, i) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-rose-950/50 text-rose-300 border border-rose-800/40 text-[10px]">
                        ★ {fav}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-semibold text-zinc-300">Your Inventory Offerings:</div>
                  {giftableItems.length === 0 ? (
                    <p className="text-xs text-zinc-500 py-6 text-center font-serif">
                      You carry no consumable herbs, glowcaps, or relics right now. Forage or explore to gather gifts.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {giftableItems.map((item) => {
                        const isFav = currentNpc.favoriteGifts.some(fav => 
                          item.name.toLowerCase().includes(fav.toLowerCase()) || fav.toLowerCase().includes(item.name.toLowerCase())
                        );

                        return (
                          <div key={item.id} className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-zinc-200 truncate flex items-center gap-1">
                                <span>{item.name}</span>
                                {isFav && <span className="text-amber-400 text-[10px]">★</span>}
                              </div>
                              <div className="text-[10px] text-zinc-400 truncate">{item.description}</div>
                            </div>

                            <button
                              onClick={() => handleSendGift(item)}
                              className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex-shrink-0 transition"
                            >
                              Present
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Tab 3: Secrets and Unspoken Lore */}
            {activeTab === 'secrets' && (
              <div className="space-y-3">
                <div className="text-xs text-zinc-400 font-serif">
                  As your trust deepens across conversation and shared moments, {currentNpc.name} confides closely guarded lore about Paramecia:
                </div>

                <div className="space-y-2.5">
                  {currentNpc.knownSecrets.map((secret, idx) => {
                    const requiredAffinity = (idx + 1) * 20;
                    const isUnlocked = currentNpc.affinity >= requiredAffinity;

                    return (
                      <div 
                        key={idx}
                        className={`p-3 rounded-xl border transition ${
                          isUnlocked 
                            ? 'bg-emerald-950/20 border-emerald-700/50 text-zinc-200' 
                            : 'bg-zinc-900/40 border-zinc-800 text-zinc-500'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-bold flex items-center gap-1.5">
                            {isUnlocked ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Lock className="w-3.5 h-3.5 text-zinc-600" />
                            )}
                            Secret Memory #{idx + 1}
                          </span>
                          <span className="text-[10px] font-mono">
                            {isUnlocked ? 'Unlocked' : `Requires ${requiredAffinity} Affinity`}
                          </span>
                        </div>

                        <p className="text-xs font-serif leading-relaxed italic">
                          {isUnlocked ? `"${secret}"` : 'This memory remains guarded. Grow closer to unlock this revelation.'}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
};
