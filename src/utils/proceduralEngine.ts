import { GameState, ChoiceOption, DiceRollResult, Item, NPC } from '../types/game';
import { WHISPERWOOD_LOCATIONS, INITIAL_NPCS } from '../data/parameciaLore';
import { rollD20 } from './dice';

export interface ActionOutcome {
  narrative: string;
  speaker?: string;
  roll?: DiceRollResult;
  hpChange?: number;
  manaChange?: number;
  goldChange?: number;
  xpChange?: number;
  newLocationId?: string;
  foundItems?: Item[];
  affinityChange?: { npcId: string; delta: number; reason: string };
  questProgress?: { questId: string; newStage?: number; completed?: boolean; note?: string };
  choices: ChoiceOption[];
  ambientWhisper?: string;
  openRelationshipModalForNpcId?: string;
}

export function generateProceduralEncounter(
  action: string,
  gameState: GameState,
  requiredCheck?: { attribute: keyof import('../types/game').CharacterAttributes; difficulty: number }
): ActionOutcome {
  const loc = WHISPERWOOD_LOCATIONS[gameState.currentLocationId] || WHISPERWOOD_LOCATIONS['mycel_haven'];
  const p = gameState.player;
  const npcs = gameState.npcs || INITIAL_NPCS;
  let rollResult: DiceRollResult | undefined;

  if (requiredCheck) {
    rollResult = rollD20(requiredCheck.attribute, p.attributes, requiredCheck.difficulty, action);
  }

  const isSuccess = rollResult ? rollResult.isSuccess : true;
  const actionLower = action.toLowerCase();

  // Find NPC at current location
  const localNpc = Object.values(npcs).find(n => n.locationId === loc.id);

  // 1. NPC Conversation & Relationship Building
  if (
    actionLower.includes('converse') || 
    actionLower.includes('talk') || 
    actionLower.includes('speak') || 
    actionLower.includes('relationship') ||
    actionLower.includes('comfort') ||
    actionLower.includes('ask')
  ) {
    if (localNpc) {
      if (localNpc.id === 'valira') {
        const affinityGain = isSuccess ? 8 : 4;
        let dialogue = `Elder Sporeweaver Valira turns to you with gentle, luminous eyes. "I sense the quiet harmony growing in your thoughts, child. The Whisperwood does not need conquerors or blades; it cries for guardians who remember how to listen."`;
        if (isSuccess && rollResult) {
          dialogue += ` Your keen perception allows you to notice the tremor in her fingers as she weaves the glowcaps. She confides: "Long ago, before the rot crept in, all of Paramecia shared one unified dream."`;
        }
        return {
          narrative: dialogue,
          speaker: localNpc.name,
          roll: rollResult,
          affinityChange: { npcId: 'valira', delta: affinityGain, reason: 'Heartfelt communion & respectful conversation' },
          xpChange: 30,
          ambientWhisper: localNpc.communionWhisper,
          choices: generateDefaultChoices(loc.id, gameState),
        };
      }

      if (localNpc.id === 'orin') {
        const affinityGain = isSuccess ? 10 : 5;
        let dialogue = `Scout Master Orin lowers his hood, his vigilant gaze softening as you stand beside him beneath the murmuring birch. "Most wanderers hurry past, too frightened of the woods to notice the details. But you... you walk with reverence."`;
        if (isSuccess && rollResult) {
          dialogue += ` He gestures towards the roots near the weeping stone. "My squad didn't vanish in violence—they were lured by an illusion of light. I've never forgiven myself for not reaching them sooner."`;
        }
        return {
          narrative: dialogue,
          speaker: localNpc.name,
          roll: rollResult,
          affinityChange: { npcId: 'orin', delta: affinityGain, reason: 'Listening to his grief with genuine empathy' },
          xpChange: 35,
          ambientWhisper: localNpc.communionWhisper,
          choices: generateDefaultChoices(loc.id, gameState),
        };
      }

      if (localNpc.id === 'kaelen') {
        const affinityGain = isSuccess ? 10 : 5;
        let dialogue = `Archivist Kaelen adjusts his membrane-rimmed magnifying lens with excited haste. "Fascinating! Look at how the cytoplasm oscillates in response to our voices! Not noise, but vibrational grammar!"`;
        if (isSuccess && rollResult) {
          dialogue += ` You exchange analytical perspectives on cellular resonance, and Kaelen's eyes light up with rare camaraderie. "At last, someone who appreciates the metabolic poetry of Paramecia!"`;
        }
        return {
          narrative: dialogue,
          speaker: localNpc.name,
          roll: rollResult,
          affinityChange: { npcId: 'kaelen', delta: affinityGain, reason: 'Engaging in intellectual and scholarly curiosity' },
          xpChange: 35,
          ambientWhisper: localNpc.communionWhisper,
          choices: generateDefaultChoices(loc.id, gameState),
        };
      }

      if (localNpc.id === 'fiona') {
        const affinityGain = isSuccess ? 10 : 6;
        let dialogue = `Bloomtender Fiona smiles warmly, brushing iridescent pollen from her braided locks. "The polypores began humming in a higher key the moment you climbed up. They feel your warm presence, traveler."`;
        if (isSuccess) {
          dialogue += ` She shares a handful of dried sweet sap with you. "When we nurture the fungal blooms with love, they weave barriers that keep sorrow from reaching the high branches."`;
        }
        return {
          narrative: dialogue,
          speaker: localNpc.name,
          roll: rollResult,
          affinityChange: { npcId: 'fiona', delta: affinityGain, reason: 'Sharing peaceful kinship with the spore canopy' },
          xpChange: 30,
          ambientWhisper: localNpc.communionWhisper,
          choices: generateDefaultChoices(loc.id, gameState),
        };
      }

      if (localNpc.id === 'sylva') {
        const affinityGain = isSuccess ? 15 : 8;
        let dialogue = `A deep, resonant vibration emanates from the colossal petrified roots of the Elder Heartwood. The crimson tears lining the bark slow their weeping. "You speak... not with demands, but with quiet sorrow that mirrors our own."`;
        if (isSuccess) {
          dialogue += ` A warm golden light pulses through the crystalline core. "We have been cold for so many winters. Thank you for sitting beside us in the dark."`;
        }
        return {
          narrative: dialogue,
          speaker: localNpc.name,
          roll: rollResult,
          affinityChange: { npcId: 'sylva', delta: affinityGain, reason: 'Sacred emotional communion with the ancient Heartwood' },
          xpChange: 60,
          ambientWhisper: localNpc.communionWhisper,
          choices: generateDefaultChoices(loc.id, gameState),
        };
      }
    }
  }

  // 2. Gift Giving & Shared Tokens
  if (actionLower.includes('gift') || actionLower.includes('offer') || actionLower.includes('present')) {
    if (localNpc) {
      return {
        narrative: `You select a gift from your satchel to offer to **${localNpc.name}**. Their eyes brighten with heartfelt gratitude as they accept the gesture of fellowship. "In Paramecia, a gift is a thread woven between two souls," they murmur warmly.`,
        speaker: localNpc.name,
        affinityChange: { npcId: localNpc.id, delta: 12, reason: 'Thoughtful and generous gift offering' },
        xpChange: 25,
        ambientWhisper: localNpc.communionWhisper,
        choices: generateDefaultChoices(loc.id, gameState),
      };
    }
  }

  // 3. Location Transitions / Travel
  if (actionLower.includes('explore') || actionLower.includes('travel') || actionLower.includes('venture') || actionLower.includes('move to')) {
    const nextLocIds = loc.connectedLocations;
    const targetLocId = nextLocIds.find(id => actionLower.includes(id.replace('_', ' '))) || nextLocIds[Math.floor(Math.random() * nextLocIds.length)];
    const targetLoc = WHISPERWOOD_LOCATIONS[targetLocId] || loc;

    const arrivedNpc = Object.values(npcs).find(n => n.locationId === targetLoc.id);

    let narrative = `You journey along winding mycorrhizal pathways towards **${targetLoc.name}**. `;
    narrative += `Bioluminescent shelf fungi cast soothing ribbons of cyan and amber along your trail. `;
    narrative += targetLoc.description;

    if (arrivedNpc) {
      narrative += ` Waiting near the canopy opening is **${arrivedNpc.name}**, who looks up with an inviting smile.`;
    }

    return {
      narrative,
      newLocationId: targetLoc.id,
      xpChange: 20,
      ambientWhisper: targetLoc.ambientWhisper,
      choices: generateDefaultChoices(targetLoc.id, gameState),
    };
  }

  // 4. Peaceful Meditation / Rest
  if (actionLower.includes('rest') || actionLower.includes('meditate') || actionLower.includes('commune with roots')) {
    const healAmount = Math.floor(p.maxHp * 0.5);
    const manaAmount = Math.floor(p.maxMana * 0.6);
    return {
      narrative: `You sit in quiet contemplation among the soft mosses and luminescent lichen. Closing your eyes, you tune your breath to the rhythmic cellular pulse of Paramecia. Your heart calms, your fatigue dissolves, and your mental clarity is deeply refreshed.`,
      hpChange: healAmount,
      manaChange: manaAmount,
      ambientWhisper: '"Rest now, gentle wanderer. The forest breathes in harmony with you..."',
      choices: generateDefaultChoices(gameState.currentLocationId, gameState),
    };
  }

  // 5. Investigate / Forage / Seek Lore & Relics
  if (actionLower.includes('investigate') || actionLower.includes('search') || actionLower.includes('gather') || actionLower.includes('forage') || actionLower.includes('harvest')) {
    if (isSuccess) {
      const foundGold = 15 + Math.floor(Math.random() * 25);
      const isQuestItemOpportunity = loc.id === 'murmuring_glen' || loc.id === 'cilia_pools';

      let foundItem: Item;
      let narrative = '';

      if (loc.id === 'murmuring_glen') {
        foundItem = {
          id: `orin_pendant_${Date.now()}`,
          name: 'Carved Willow Scout Pendant',
          type: 'relic',
          rarity: 'rare',
          description: 'A weathered willow medallion engraved with the insignia of the Whisperwood rangers. Belongs to Scout Master Orin.',
          icon: 'Compass',
          value: 45,
          quantity: 1,
        };
        narrative = `Your careful search near the weeping birch stones uncovers a buried heirloom: **${foundItem.name}**, softly pulsing with resonant memories. Returning this to Scout Master Orin would bring him immense peace.`;
      } else {
        foundItem = {
          id: `glowcap_${Date.now()}`,
          name: 'Resonant Glowcap Cluster',
          type: 'consumable',
          rarity: 'uncommon',
          description: 'Luminescent mushrooms favored by Sporeweavers for tea, salves, and mutual communion.',
          icon: 'Sparkles',
          effects: { restoreMana: 25 },
          value: 25,
          quantity: 1,
        };
        narrative = `Beneath an overhanging shelf of living ironwood, you unearth a thriving cluster of **${foundItem.name}** and gather **${foundGold} Lichen Coins** left behind by appreciative woodland wanderers.`;
      }

      return {
        narrative,
        roll: rollResult,
        goldChange: foundGold,
        xpChange: 35,
        foundItems: [foundItem],
        choices: generateDefaultChoices(gameState.currentLocationId, gameState),
      };
    } else {
      return {
        narrative: `You examine the swirling spore mists and tangled roots, but the subtle patterns slip past your grasp. A faint gust of comforting wind whispers that patience will reveal what you seek.`,
        roll: rollResult,
        manaChange: 5,
        choices: generateDefaultChoices(gameState.currentLocationId, gameState),
      };
    }
  }

  // 6. Default Atmospheric Interaction
  return {
    narrative: `You ${action}. The bioluminescent canopy responds with a gentle, harmonious hum, ripples of cyan light cascading across the moss-covered branches. Paramecia welcomes your peaceful presence.`,
    roll: rollResult,
    xpChange: 20,
    ambientWhisper: loc.ambientWhisper,
    choices: generateDefaultChoices(gameState.currentLocationId, gameState),
  };
}

export function generateDefaultChoices(locationId: string, gameState?: GameState): ChoiceOption[] {
  const loc = WHISPERWOOD_LOCATIONS[locationId] || WHISPERWOOD_LOCATIONS['mycel_haven'];
  const npcs = gameState?.npcs || INITIAL_NPCS;
  const choices: ChoiceOption[] = [];

  // 1. NPC interaction choice if someone is here
  const localNpc = Object.values(npcs).find(n => n.locationId === loc.id);
  if (localNpc) {
    choices.push({
      id: `choice_npc_talk_${localNpc.id}`,
      text: `Converse with ${localNpc.name} (${localNpc.relationshipStatus})`,
      actionType: 'dialogue',
      targetNpcId: localNpc.id,
      riskLevel: 'safe',
      tooltip: `Deepen your relationship bond, learn secrets, or discuss quests with ${localNpc.name}.`,
    });

    choices.push({
      id: `choice_npc_empathy_${localNpc.id}`,
      text: `Commune deeply with ${localNpc.name}`,
      actionType: 'relationship',
      targetNpcId: localNpc.id,
      requiredCheck: { attribute: 'insight', difficulty: 11 },
      riskLevel: 'moderate',
      tooltip: `Insight check to perceive their unspoken needs and build stronger affinity.`,
    });
  }

  // 2. Investigate / Forage / Seek Relics
  choices.push({
    id: `choice_inv_${locationId}`,
    text: `Search for rare botanical gifts & historical relics in the ${loc.biome.toLowerCase()}`,
    actionType: 'investigate',
    requiredCheck: { attribute: 'insight', difficulty: 10 },
    riskLevel: 'safe',
  });

  // 3. Connect to nearby locations
  loc.connectedLocations.forEach((nextId) => {
    const nextLoc = WHISPERWOOD_LOCATIONS[nextId];
    if (nextLoc) {
      const npcAtNext = Object.values(npcs).find(n => n.locationId === nextLoc.id);
      const suffix = npcAtNext ? ` (${npcAtNext.name})` : '';
      choices.push({
        id: `choice_travel_${nextId}`,
        text: `Travel to ${nextLoc.name}${suffix}`,
        actionType: 'explore',
        riskLevel: 'safe',
      });
    }
  });

  // 4. Peaceful Meditation / Rest
  choices.push({
    id: `choice_rest_${locationId}`,
    text: `Meditate among the living roots & restore vitality`,
    actionType: 'rest',
    riskLevel: 'safe',
  });

  return choices.slice(0, 4);
}
