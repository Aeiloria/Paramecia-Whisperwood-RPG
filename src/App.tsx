/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { 
  PlayerCharacter, GameState, ChoiceOption, 
  DiceRollResult, NarrativeEntry, Item, NPC
} from './types/game';
import { 
  WHISPERWOOD_LOCATIONS, INITIAL_QUESTS, 
  INITIAL_LORE, INITIAL_NPCS
} from './data/parameciaLore';
import { Header } from './components/Header';
import { StoryLog } from './components/StoryLog';
import { CustomActionInput } from './components/CustomActionInput';
import { CharacterSheet } from './components/CharacterSheet';
import { InventoryModal } from './components/InventoryModal';
import { RelationshipModal } from './components/RelationshipModal';
import { CodexModal } from './components/CodexModal';
import { MapModal } from './components/MapModal';
import { CharacterCreation } from './components/CharacterCreation';
import { DiceRollOverlay } from './components/DiceRollOverlay';
import { audio } from './utils/audio';
import { rollD20 } from './utils/dice';
import { generateProceduralEncounter, generateDefaultChoices } from './utils/proceduralEngine';
import confetti from 'canvas-confetti';

const STORAGE_KEY = 'paramecia_whisperwood_save_v2';

function calculateRelationshipStatus(affinity: number): NPC['relationshipStatus'] {
  if (affinity >= 90) return 'Bonded Kin';
  if (affinity >= 70) return 'Respected Ally';
  if (affinity >= 50) return 'Trusted Confidant';
  if (affinity >= 30) return 'Curious Ally';
  if (affinity >= 15) return 'Acquaintance';
  return 'Stranger';
}

export default function App() {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [availableChoices, setAvailableChoices] = useState<ChoiceOption[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeRoll, setActiveRoll] = useState<DiceRollResult | null>(null);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

  // Modals state
  const [isInventoryOpen, setIsInventoryOpen] = useState(false);
  const [isCharacterSheetOpen, setIsCharacterSheetOpen] = useState(false);
  const [isCodexOpen, setIsCodexOpen] = useState(false);
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [isRelationshipOpen, setIsRelationshipOpen] = useState(false);
  const [selectedNpcId, setSelectedNpcId] = useState<string | undefined>(undefined);

  const [whispersCollected, setWhispersCollected] = useState<string[]>([
    '"The roots remember what the leaves forget... Listen, and the woods shall speak."',
    '"Three steps left of the weeping stone, lies the key that was never forged..."',
    '"A gentle word opens gates that no blade could ever sever."'
  ]);

  // Load game from localStorage on initial mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: GameState = JSON.parse(saved);
        // Ensure npcs exists and no residual combat
        const npcs = parsed.npcs && Object.keys(parsed.npcs).length > 0 ? parsed.npcs : { ...INITIAL_NPCS };
        const cleanedState: GameState = {
          ...parsed,
          npcs,
          activeCombat: undefined,
        };
        setGameState(cleanedState);
        setAvailableChoices(generateDefaultChoices(cleanedState.currentLocationId || 'mycel_haven', cleanedState));
      }
    } catch {
      // ignore
    }
  }, []);

  // Save game to localStorage on state changes
  useEffect(() => {
    if (gameState) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(gameState));
      } catch {
        // ignore
      }
    }
  }, [gameState]);

  // Handle Character Creation completion
  const handleCharacterCreated = (player: PlayerCharacter) => {
    const startLoc = WHISPERWOOD_LOCATIONS['mycel_haven'];
    const initialEntry: NarrativeEntry = {
      id: `entry_${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'story',
      speaker: 'The Whisperwood',
      locationName: startLoc.name,
      content: `You awaken amidst the towering, bioluminescent roots of **${startLoc.name}**. Above, the ancient canopy shimmers with turquoise and emerald spore-dust. Elder Sporeweaver Valira turns toward you, her luminous eyes filled with compassionate warmth. In this realm of cellular mysticism, blades and violence hold no power—only empathy, understanding, and heartfelt bonds can heal the weeping roots of Paramecia.`,
      ambientSound: startLoc.ambientWhisper,
    };

    const newGameState: GameState = {
      player,
      currentLocationId: 'mycel_haven',
      visitedLocations: ['mycel_haven'],
      history: [initialEntry],
      activeQuests: [...INITIAL_QUESTS],
      discoveredLore: [...INITIAL_LORE],
      npcs: { ...INITIAL_NPCS },
      turnCount: 1,
      timeOfDay: 'Dawn',
      whisperMood: 'Calm',
      isAIGenerating: false,
      soundEnabled: true,
      ambientVolume: 0.05,
    };

    setGameState(newGameState);
    setAvailableChoices(generateDefaultChoices('mycel_haven', newGameState));
    audio.toggleAmbientDrone(true);
  };

  // Toggle Sound & Ambience
  const handleToggleSound = () => {
    if (!gameState) return;
    const nextState = !gameState.soundEnabled;
    audio.setMuted(!nextState);
    audio.toggleAmbientDrone(nextState);
    setGameState((prev) => prev ? { ...prev, soundEnabled: nextState } : null);
  };

  // Level Up Check
  const checkLevelUp = (player: PlayerCharacter): PlayerCharacter => {
    if (player.xp >= player.nextLevelXp) {
      audio.playCriticalSuccess();
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.5 },
      });

      const nextLevel = player.level + 1;
      return {
        ...player,
        level: nextLevel,
        xp: player.xp - player.nextLevelXp,
        nextLevelXp: Math.floor(player.nextLevelXp * 1.5),
        maxHp: player.maxHp + 6,
        hp: player.maxHp + 6,
        maxMana: player.maxMana + 8,
        mana: player.maxMana + 8,
        attributes: {
          vigor: player.attributes.vigor + 1,
          agility: player.attributes.agility + 1,
          resonance: player.attributes.resonance + 1,
          insight: player.attributes.insight + 1,
          cunning: player.attributes.cunning + 1,
        }
      };
    }
    return player;
  };

  // Handle NPC Affinity Updates & Status Rank-Ups
  const handleUpdateAffinity = useCallback((npcId: string, amount: number, reason: string) => {
    setGameState((prev) => {
      if (!prev) return prev;
      const npcs = { ...(prev.npcs || INITIAL_NPCS) };
      const currentNpc = npcs[npcId];
      if (!currentNpc) return prev;

      const oldStatus = currentNpc.relationshipStatus;
      const newAffinity = Math.max(0, Math.min(currentNpc.maxAffinity, currentNpc.affinity + amount));
      const newStatus = calculateRelationshipStatus(newAffinity);
      const hasRankedUp = newStatus !== oldStatus && newAffinity > currentNpc.affinity;

      npcs[npcId] = {
        ...currentNpc,
        affinity: newAffinity,
        relationshipStatus: newStatus,
      };

      const entries: NarrativeEntry[] = [
        {
          id: `affinity_${Date.now()}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: 'dialogue',
          speaker: currentNpc.name,
          content: `Bond deepened with **${currentNpc.name}** (+${amount} Affinity). *Reason: ${reason}*`,
          locationName: prev.currentLocationId,
        }
      ];

      if (hasRankedUp) {
        audio.playCriticalSuccess();
        confetti({
          particleCount: 90,
          spread: 75,
          origin: { y: 0.4 },
        });

        entries.push({
          id: `rankup_${Date.now()}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: 'story',
          speaker: 'The Whisperwood',
          content: `🌟 **Relationship Milestone Reached!** Your bond with **${currentNpc.name}** has elevated from *${oldStatus}* to **${newStatus}**! Their heart is open to your presence.`,
          locationName: prev.currentLocationId,
        });
      }

      return {
        ...prev,
        npcs,
        history: [...prev.history, ...entries],
      };
    });
  }, []);

  // Handle Gift Giving
  const handleGiftItem = useCallback((npcId: string, item: Item) => {
    setGameState((prev) => {
      if (!prev) return prev;
      const player = prev.player;
      const updatedInv = [...player.inventory];
      const itemIdx = updatedInv.findIndex((i) => i.id === item.id);
      if (itemIdx >= 0) {
        if (updatedInv[itemIdx].quantity && updatedInv[itemIdx].quantity! > 1) {
          updatedInv[itemIdx].quantity! -= 1;
        } else {
          updatedInv.splice(itemIdx, 1);
        }
      }

      const npcs = { ...(prev.npcs || INITIAL_NPCS) };
      const npc = npcs[npcId];
      if (!npc) return prev;

      const isFav = npc.favoriteGifts.some(fav => 
        item.name.toLowerCase().includes(fav.toLowerCase()) || fav.toLowerCase().includes(item.name.toLowerCase())
      );
      const gain = isFav ? 18 : 10;
      const newAffinity = Math.min(npc.maxAffinity, npc.affinity + gain);
      const newStatus = calculateRelationshipStatus(newAffinity);

      npcs[npcId] = {
        ...npc,
        affinity: newAffinity,
        relationshipStatus: newStatus,
      };

      const giftEntry: NarrativeEntry = {
        id: `gift_${Date.now()}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'loot',
        speaker: npc.name,
        content: `You presented **${item.name}** to **${npc.name}**. ${isFav ? '✨ They are deeply touched—it is one of their cherished tokens!' : 'They accepted your generous offering with a thankful heart.'} (+${gain} Affinity)`,
        locationName: prev.currentLocationId,
      };

      return {
        ...prev,
        player: { ...player, inventory: updatedInv },
        npcs,
        history: [...prev.history, giftEntry],
      };
    });
  }, []);

  // Handle Dialogue Topic from Relationship Modal
  const handleStartDialogueTopic = useCallback((npcId: string, topic: string) => {
    setGameState((prev) => {
      if (!prev) return prev;
      const npc = (prev.npcs || INITIAL_NPCS)[npcId];
      if (!npc) return prev;

      const dialogueEntry: NarrativeEntry = {
        id: `dia_${Date.now()}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'dialogue',
        speaker: npc.name,
        content: `You and **${npc.name}** conversed about: "${topic}". An atmosphere of quiet mutual understanding settles over you.`,
        locationName: prev.currentLocationId,
      };

      return {
        ...prev,
        history: [...prev.history, dialogueEntry],
      };
    });
  }, []);

  // Execute Action via Gemini API with procedural fallback
  const processAction = async (
    actionText: string,
    actionType: ChoiceOption['actionType'],
    rollResult?: DiceRollResult,
    targetNpcId?: string
  ) => {
    if (!gameState) return;
    setIsGenerating(true);

    const player = gameState.player;
    const location = WHISPERWOOD_LOCATIONS[gameState.currentLocationId] || WHISPERWOOD_LOCATIONS['mycel_haven'];
    const npcs = gameState.npcs || INITIAL_NPCS;

    let narrativeText = '';
    let speaker = 'The Whisperwood';
    let hpDelta = 0;
    let manaDelta = 0;
    let goldDelta = 0;
    let xpDelta = 25;
    let nextChoices: ChoiceOption[] = [];
    let ambientWhisper = '';
    let targetNewLocationId: string | undefined;
    let outcomeAffinityChange: { npcId: string; delta: number; reason: string } | undefined;

    const updatedHistory = [...gameState.history];

    try {
      const response = await fetch('/api/narrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: actionText,
          actionType,
          character: player,
          location,
          history: gameState.history.slice(-4),
          rollResult,
          targetNpcId,
        }),
      });

      const data = await response.json();

      if (data && !data.fallback) {
        narrativeText = data.narrative || 'The spores drift quietly through the hollows.';
        speaker = data.speaker || 'The Whisperwood';
        hpDelta = data.hpChange || 0;
        manaDelta = data.manaChange || 0;
        goldDelta = data.goldChange || 0;
        xpDelta = data.xpChange || 25;
        ambientWhisper = data.ambientWhisper || '';
        
        if (data.affinityChange && data.affinityChange.npcId) {
          outcomeAffinityChange = {
            npcId: data.affinityChange.npcId,
            delta: data.affinityChange.affinityDelta || 8,
            reason: data.affinityChange.reason || 'Heartfelt dialogue',
          };
        }

        if (data.choices && Array.isArray(data.choices)) {
          nextChoices = data.choices.map((c: any) => ({
            id: c.id || `choice_${Date.now()}_${Math.random()}`,
            text: c.text,
            actionType: c.actionType || 'dialogue',
            riskLevel: c.riskLevel || 'safe',
            requiredCheck: c.checkStat ? {
              attribute: c.checkStat.toLowerCase() as any,
              difficulty: c.checkDc || 11,
            } : undefined,
          }));
        }

        if (data.foundItem) {
          const newItem: Item = {
            id: `item_${Date.now()}`,
            name: data.foundItem.name,
            type: data.foundItem.type || 'relic',
            rarity: data.foundItem.rarity || 'uncommon',
            description: data.foundItem.description || 'A rare token of Paramecia.',
            icon: 'Sparkles',
            value: data.foundItem.value || 25,
            effects: {
              healHp: data.foundItem.healHp,
              restoreMana: data.foundItem.restoreMana,
            }
          };
          audio.playLoot();
          player.inventory.push(newItem);
        }
      } else {
        // Fallback to Procedural Engine
        const outcome = generateProceduralEncounter(actionText, gameState, rollResult ? {
          attribute: rollResult.statName.toLowerCase() as any,
          difficulty: rollResult.difficulty || 11,
        } : undefined);

        narrativeText = outcome.narrative;
        speaker = outcome.speaker || 'The Whisperwood';
        hpDelta = outcome.hpChange || 0;
        manaDelta = outcome.manaChange || 0;
        goldDelta = outcome.goldChange || 0;
        xpDelta = outcome.xpChange || 25;
        nextChoices = outcome.choices;
        ambientWhisper = outcome.ambientWhisper || '';
        targetNewLocationId = outcome.newLocationId;
        outcomeAffinityChange = outcome.affinityChange;

        if (outcome.foundItems && outcome.foundItems.length > 0) {
          audio.playLoot();
          player.inventory.push(...outcome.foundItems);
        }
      }

      if (ambientWhisper && !whispersCollected.includes(ambientWhisper)) {
        setWhispersCollected((prev) => [ambientWhisper, ...prev]);
      }

      // Compute new player vitals
      let updatedPlayer: PlayerCharacter = {
        ...player,
        hp: Math.max(0, Math.min(player.maxHp, player.hp + hpDelta)),
        mana: Math.max(0, Math.min(player.maxMana, player.mana + manaDelta)),
        gold: Math.max(0, player.gold + goldDelta),
        xp: player.xp + xpDelta,
      };

      updatedPlayer = checkLevelUp(updatedPlayer);

      // Append narrative entry
      const narrativeEntry: NarrativeEntry = {
        id: `nar_${Date.now()}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: actionType === 'dialogue' || actionType === 'relationship' ? 'dialogue' : 'story',
        speaker,
        content: narrativeText,
        locationName: location.name,
        ambientSound: ambientWhisper,
      };

      updatedHistory.push(narrativeEntry);

      // Process affinity change if any
      const updatedNpcs = { ...npcs };
      if (outcomeAffinityChange && updatedNpcs[outcomeAffinityChange.npcId]) {
        const target = updatedNpcs[outcomeAffinityChange.npcId];
        const oldStatus = target.relationshipStatus;
        const newAff = Math.min(target.maxAffinity, target.affinity + outcomeAffinityChange.delta);
        const newStat = calculateRelationshipStatus(newAff);
        updatedNpcs[outcomeAffinityChange.npcId] = {
          ...target,
          affinity: newAff,
          relationshipStatus: newStat,
        };

        if (newStat !== oldStatus && newAff > target.affinity) {
          audio.playCriticalSuccess();
          confetti({ particleCount: 75, spread: 60, origin: { y: 0.4 } });
          updatedHistory.push({
            id: `rank_${Date.now()}`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            type: 'story',
            speaker: 'The Whisperwood',
            content: `🌟 **Relationship Milestone!** Your bond with **${target.name}** is now **${newStat}**!`,
            locationName: location.name,
          });
        }
      }

      // Advance Time of Day
      const timeCycle: GameState['timeOfDay'][] = ['Dawn', 'High Sporefall', 'Dusk-Murmur', 'Deep Twilight'];
      const nextTime = timeCycle[(gameState.turnCount + 1) % timeCycle.length];

      const finalLocId = targetNewLocationId || gameState.currentLocationId;
      const finalVisited = gameState.visitedLocations.includes(finalLocId) 
        ? gameState.visitedLocations 
        : [...gameState.visitedLocations, finalLocId];

      const updatedState: GameState = {
        ...gameState,
        currentLocationId: finalLocId,
        visitedLocations: finalVisited,
        player: updatedPlayer,
        npcs: updatedNpcs,
        history: updatedHistory,
        turnCount: gameState.turnCount + 1,
        timeOfDay: nextTime,
        activeCombat: undefined,
      };

      setGameState(updatedState);
      setAvailableChoices(
        nextChoices.length > 0 ? nextChoices : generateDefaultChoices(finalLocId, updatedState)
      );
    } catch (err) {
      console.error('Error processing action:', err);
      // Fallback
      const fallbackOutcome = generateProceduralEncounter(actionText, gameState);
      const fallbackEntry: NarrativeEntry = {
        id: `fb_${Date.now()}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'story',
        speaker: fallbackOutcome.speaker || 'The Whisperwood',
        content: fallbackOutcome.narrative,
        locationName: location.name,
      };

      const finalLoc = fallbackOutcome.newLocationId || gameState.currentLocationId;
      const updatedState: GameState = {
        ...gameState,
        currentLocationId: finalLoc,
        history: [...updatedHistory, fallbackEntry],
        activeCombat: undefined,
      };
      setGameState(updatedState);
      setAvailableChoices(fallbackOutcome.choices);
    } finally {
      setIsGenerating(false);
    }
  };

  // Choice Selection with Dice Check if required
  const handleSelectChoice = (choice: ChoiceOption) => {
    if (isGenerating) return;

    // Direct opening of relationship modal if targeted
    if (choice.targetNpcId && (choice.actionType === 'dialogue' || choice.actionType === 'relationship')) {
      setSelectedNpcId(choice.targetNpcId);
    }

    if (choice.requiredCheck && gameState) {
      const roll = rollD20(
        choice.requiredCheck.attribute,
        gameState.player.attributes,
        choice.requiredCheck.difficulty,
        choice.text
      );

      setActiveRoll(roll);
      setPendingAction(() => () => {
        processAction(choice.text, choice.actionType, roll, choice.targetNpcId);
      });
    } else {
      processAction(choice.text, choice.actionType, undefined, choice.targetNpcId);
    }
  };

  // Freeform Custom Action
  const handleExecuteCustomAction = (customAction: string) => {
    if (isGenerating || !gameState) return;

    const lower = customAction.toLowerCase();
    let stat: keyof import('./types/game').CharacterAttributes = 'insight';
    let dc = 12;

    if (lower.includes('resonance') || lower.includes('commune') || lower.includes('sing') || lower.includes('channel')) {
      stat = 'resonance';
      dc = 11;
    } else if (lower.includes('comfort') || lower.includes('empathy') || lower.includes('perceive') || lower.includes('listen')) {
      stat = 'insight';
      dc = 12;
    } else if (lower.includes('cunning') || lower.includes('sneak') || lower.includes('clever') || lower.includes('persuade')) {
      stat = 'cunning';
      dc = 12;
    } else if (lower.includes('climb') || lower.includes('endure') || lower.includes('gather')) {
      stat = 'vigor';
      dc = 11;
    }

    const roll = rollD20(stat, gameState.player.attributes, dc, customAction);
    setActiveRoll(roll);
    setPendingAction(() => () => {
      processAction(customAction, 'custom', roll);
    });
  };

  // Travel via Map
  const handleTravel = (targetLocationId: string) => {
    if (!gameState || targetLocationId === gameState.currentLocationId) return;

    const targetLoc = WHISPERWOOD_LOCATIONS[targetLocationId];
    if (!targetLoc) return;

    audio.playLoot();
    setIsMapOpen(false);

    const npcs: Record<string, NPC> = gameState.npcs || INITIAL_NPCS;
    const residentNpc = (Object.values(npcs) as NPC[]).find(n => n.locationId === targetLoc.id);

    const travelEntry: NarrativeEntry = {
      id: `travel_${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'story',
      speaker: 'The Whisperwood',
      locationName: targetLoc.name,
      content: `You traverse the bioluminescent moss trails to arrive at **${targetLoc.name}**. ${targetLoc.description}${residentNpc ? ` You spot **${residentNpc.name}** nearby, their demeanor welcoming.` : ''}`,
      ambientSound: targetLoc.ambientWhisper,
    };

    const nextVisited = gameState.visitedLocations.includes(targetLocationId)
      ? gameState.visitedLocations
      : [...gameState.visitedLocations, targetLocationId];

    const nextState: GameState = {
      ...gameState,
      currentLocationId: targetLocationId,
      visitedLocations: nextVisited,
      history: [...gameState.history, travelEntry],
      turnCount: gameState.turnCount + 1,
    };

    setGameState(nextState);
    setAvailableChoices(generateDefaultChoices(targetLocationId, nextState));
  };

  // Inventory Management
  const handleEquipItem = (item: Item) => {
    if (!gameState) return;
    const player = gameState.player;
    const isCurrentlyEquipped = player.equipment[item.type as keyof typeof player.equipment]?.id === item.id;

    const updatedEquip = { ...player.equipment };
    let acBonus = 0;

    if (item.type === 'weapon') {
      updatedEquip.weapon = isCurrentlyEquipped ? undefined : item;
    } else if (item.type === 'armor') {
      updatedEquip.armor = isCurrentlyEquipped ? undefined : item;
      acBonus = isCurrentlyEquipped ? -(item.effects?.armorClassBonus || 0) : (item.effects?.armorClassBonus || 0);
    } else if (item.type === 'relic') {
      updatedEquip.relic = isCurrentlyEquipped ? undefined : item;
    }

    const updatedInv = player.inventory.map((i) => {
      if (i.id === item.id) {
        return { ...i, isEquipped: !isCurrentlyEquipped };
      }
      if (i.type === item.type && !isCurrentlyEquipped) {
        return { ...i, isEquipped: false };
      }
      return i;
    });

    setGameState({
      ...gameState,
      player: {
        ...player,
        equipment: updatedEquip,
        inventory: updatedInv,
        armorClass: Math.max(10, player.armorClass + acBonus),
      }
    });
  };

  const handleUseItem = (item: Item) => {
    if (!gameState) return;
    const player = gameState.player;
    const heal = item.effects?.healHp || 0;
    const mana = item.effects?.restoreMana || 0;

    let updatedInv = [...player.inventory];
    const idx = updatedInv.findIndex((i) => i.id === item.id);
    if (idx >= 0) {
      if (updatedInv[idx].quantity && updatedInv[idx].quantity! > 1) {
        updatedInv[idx].quantity! -= 1;
      } else {
        updatedInv.splice(idx, 1);
      }
    }

    const useEntry: NarrativeEntry = {
      id: `use_${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'loot',
      speaker: 'Item Consumed',
      content: `You ingested **${item.name}**. ${heal > 0 ? `Restored +${heal} HP.` : ''} ${mana > 0 ? `Restored +${mana} Mana.` : ''}`,
    };

    setGameState({
      ...gameState,
      player: {
        ...player,
        hp: Math.min(player.maxHp, player.hp + heal),
        mana: Math.min(player.maxMana, player.mana + mana),
        inventory: updatedInv,
      },
      history: [...gameState.history, useEntry],
    });
  };

  const handleDropItem = (itemId: string) => {
    if (!gameState) return;
    setGameState({
      ...gameState,
      player: {
        ...gameState.player,
        inventory: gameState.player.inventory.filter((i) => i.id !== itemId),
      }
    });
  };

  const handleInspectItem = async (item: Item): Promise<string> => {
    try {
      const res = await fetch('/api/inspect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetName: item.name,
          targetType: item.type,
          context: item.description,
        }),
      });
      const data = await res.json();
      return data.analysis || item.description;
    } catch {
      return item.description;
    }
  };

  const handleResetGame = () => {
    localStorage.removeItem(STORAGE_KEY);
    setGameState(null);
    audio.toggleAmbientDrone(false);
  };

  // If no active character/game, show Character Creation screen
  if (!gameState) {
    return <CharacterCreation onComplete={handleCharacterCreated} />;
  }

  const currentLoc = WHISPERWOOD_LOCATIONS[gameState.currentLocationId] || WHISPERWOOD_LOCATIONS['mycel_haven'];
  const npcs: Record<string, NPC> = gameState.npcs || INITIAL_NPCS;
  const nearbyNpc = (Object.values(npcs) as NPC[]).find(n => n.locationId === currentLoc.id);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans selection:bg-emerald-500/30 selection:text-emerald-200">
      {/* Top App Header */}
      <Header
        player={gameState.player}
        location={currentLoc}
        timeOfDay={gameState.timeOfDay}
        soundEnabled={gameState.soundEnabled}
        onToggleSound={handleToggleSound}
        onOpenInventory={() => setIsInventoryOpen(true)}
        onOpenCodex={() => setIsCodexOpen(true)}
        onOpenQuests={() => setIsCodexOpen(true)}
        onOpenRelationships={() => {
          setSelectedNpcId(nearbyNpc?.id || undefined);
          setIsRelationshipOpen(true);
        }}
        onOpenMap={() => setIsMapOpen(true)}
        onOpenCharacterSheet={() => setIsCharacterSheetOpen(true)}
        onResetGame={handleResetGame}
        activeQuestCount={gameState.activeQuests.filter(q => q.status === 'active').length}
        nearbyNpcName={nearbyNpc?.name}
      />

      {/* Main RPG Game Screen Layout */}
      <main className="flex-1 flex flex-col max-w-7xl w-full mx-auto overflow-hidden">
        {/* Narrative & Story Terminal */}
        <StoryLog
          history={gameState.history}
          availableChoices={availableChoices}
          isGenerating={isGenerating}
          onSelectChoice={handleSelectChoice}
        />

        {/* Custom "Do Anything" Action Bar */}
        <CustomActionInput
          onExecuteAction={handleExecuteCustomAction}
          disabled={isGenerating}
        />
      </main>

      {/* Modals & Overlays */}
      <CharacterSheet
        player={gameState.player}
        isOpen={isCharacterSheetOpen}
        onClose={() => setIsCharacterSheetOpen(false)}
        onOpenInventory={() => {
          setIsCharacterSheetOpen(false);
          setIsInventoryOpen(true);
        }}
      />

      <InventoryModal
        player={gameState.player}
        isOpen={isInventoryOpen}
        onClose={() => setIsInventoryOpen(false)}
        onEquipItem={handleEquipItem}
        onUseItem={handleUseItem}
        onDropItem={handleDropItem}
        onInspectItem={handleInspectItem}
      />

      {/* Relationships & Bonds Modal */}
      <RelationshipModal
        npcs={npcs}
        player={gameState.player}
        activeQuests={gameState.activeQuests}
        currentLocationId={gameState.currentLocationId}
        selectedNpcId={selectedNpcId}
        isOpen={isRelationshipOpen}
        onClose={() => setIsRelationshipOpen(false)}
        onUpdateAffinity={handleUpdateAffinity}
        onGiftItem={handleGiftItem}
        onStartDialogueTopic={handleStartDialogueTopic}
      />

      {/* Codex & Quest Journal Modal */}
      <CodexModal
        quests={gameState.activeQuests}
        lore={gameState.discoveredLore}
        whispersCollected={whispersCollected}
        isOpen={isCodexOpen}
        onClose={() => setIsCodexOpen(false)}
      />

      <MapModal
        currentLocationId={gameState.currentLocationId}
        visitedLocationIds={gameState.visitedLocations}
        isOpen={isMapOpen}
        onClose={() => setIsMapOpen(false)}
        onTravel={handleTravel}
      />

      {/* 3D Dice Rolling Animation Overlay */}
      {activeRoll && (
        <DiceRollOverlay
          rollResult={activeRoll}
          onComplete={() => {
            setActiveRoll(null);
            if (pendingAction) {
              pendingAction();
              setPendingAction(null);
            }
          }}
        />
      )}
    </div>
  );
}
