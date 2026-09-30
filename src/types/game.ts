export type CharacterClass = 
  | 'Sporeweaver'
  | 'Barkwarden'
  | 'Mist-Stalker'
  | 'Cellular Arcanist'
  | 'Relic Forager';

export interface CharacterAttributes {
  vigor: number;      // Strength, Constitution, Physical resilience
  agility: number;    // Reflexes, Stealth, Speed
  resonance: number;  // Spore magic, Arcane mana, Mycelial attunement
  insight: number;    // Perception, Lore, Whisper deciphering
  cunning: number;    // Wits, Trickery, Persuasion, Tactics
}

export type ItemType = 'weapon' | 'armor' | 'consumable' | 'relic' | 'material' | 'trinket';
export type ItemRarity = 'common' | 'uncommon' | 'rare' | 'eldritch' | 'mythic';

export interface Item {
  id: string;
  name: string;
  type: ItemType;
  rarity: ItemRarity;
  description: string;
  lore?: string;
  icon: string;
  effects?: {
    hpBonus?: number;
    manaBonus?: number;
    armorClassBonus?: number;
    statBonus?: Partial<CharacterAttributes>;
    healHp?: number;
    restoreMana?: number;
    cureBlight?: boolean;
    damage?: number;
  };
  value: number;
  quantity?: number;
  isEquipped?: boolean;
  slot?: 'mainHand' | 'offHand' | 'armor' | 'relic' | 'trinket';
}

export interface StatusEffect {
  id: string;
  name: string; // e.g. 'Poisoned', 'Blessed', 'Spore-Shielded', 'Blighted'
  description: string;
  type: 'buff' | 'debuff';
  duration: number; // turns/rounds remaining
  statModifiers?: Partial<CharacterAttributes>;
  dotDamage?: number; // damage dealt each turn
  healPerTurn?: number; // hp restored each turn
  armorClassBonus?: number; // ac bonus while active
  attackBonus?: number;
  icon: string; // 'Biohazard' | 'Sparkles' | 'Shield' | 'Skull' | 'Flame' | 'Zap' | 'Heart'
}

export interface CombatLogEntry {
  id: string;
  text: string;
  icon?: 'Poisoned' | 'Blessed' | 'Sword' | 'Shield' | 'Zap' | 'FlaskRound' | 'Skull' | 'Sparkles' | 'AlertTriangle' | 'Heart' | 'Biohazard' | string;
  effectType?: 'buff' | 'debuff' | 'damage' | 'heal' | 'info' | 'status';
  effectName?: string;
}

export interface PlayerCharacter {
  name: string;
  characterClass: CharacterClass;
  title: string;
  level: number;
  xp: number;
  nextLevelXp: number;
  hp: number;
  maxHp: number;
  mana: number;
  maxMana: number;
  sporeAffinity: number; // 0 to 100
  armorClass: number;
  gold: number; // Lichen shards / Paramecian coin
  attributes: CharacterAttributes;
  equipment: {
    mainHand?: Item;
    offHand?: Item;
    armor?: Item;
    relic?: Item;
    trinket?: Item;
  };
  inventory: Item[];
  activeEffects: StatusEffect[];
  backstory: string;
  avatarIcon: string;
}

export interface Enemy {
  id: string;
  name: string;
  title: string;
  description: string;
  hp: number;
  maxHp: number;
  armorClass: number;
  attackPower: number;
  attackName: string;
  activeEffects?: StatusEffect[];
  specialAbility?: {
    name: string;
    description: string;
    cooldown: number;
    currentCooldown: number;
  };
  sporesDropped: number;
  goldDropped: number;
  lootTable?: Item[];
  avatar: string;
  intent?: 'attack' | 'defend' | 'cast' | 'blight';
  intentDetails?: string;
}

export type RelationshipStatus = 
  | 'Stranger' 
  | 'Acquaintance' 
  | 'Curious Ally' 
  | 'Trusted Confidant' 
  | 'Respected Ally' 
  | 'Bonded Kin';

export interface DialogueOption {
  id: string;
  text: string;
  response: string;
  affinityGain: number;
  requiredCheck?: {
    attribute: keyof CharacterAttributes;
    difficulty: number;
  };
  questTriggerId?: string;
  unlockedSecret?: string;
}

export interface NPC {
  id: string;
  name: string;
  title: string;
  locationId: string;
  avatar: string;
  relationshipStatus: RelationshipStatus;
  affinity: number; // 0 - 100
  maxAffinity: number;
  bio: string;
  personality: string[];
  favoriteGifts: string[];
  knownSecrets: string[];
  revealedSecrets: string[];
  unlockedPerk?: string;
  currentQuestId?: string;
  greeting: string;
  communionWhisper: string;
}

export interface ChoiceOption {
  id: string;
  text: string;
  actionType: 'explore' | 'dialogue' | 'investigate' | 'rest' | 'custom' | 'relationship' | 'gift' | 'quest' | 'commune' | 'combat' | 'cast';
  requiredCheck?: {
    attribute: keyof CharacterAttributes;
    difficulty: number;
  };
  tooltip?: string;
  riskLevel?: 'safe' | 'moderate' | 'perilous' | 'deadly';
  targetNpcId?: string;
}

export interface DiceRollResult {
  dice: number; // 1-20
  modifier: number;
  statName: string;
  total: number;
  difficulty?: number;
  isSuccess?: boolean;
  isCriticalSuccess?: boolean;
  isCriticalFailure?: boolean;
  reason: string;
}

export interface NarrativeEntry {
  id: string;
  timestamp: string;
  type: 'story' | 'player_action' | 'combat' | 'roll' | 'whisper' | 'loot' | 'system' | 'dialogue';
  speaker?: string;
  content: string;
  locationName?: string;
  roll?: DiceRollResult;
  choices?: ChoiceOption[];
  imagePrompt?: string;
  ambientSound?: string;
}

export interface LocationNode {
  id: string;
  name: string;
  title: string;
  biome: string;
  description: string;
  dangerLevel: 'Safe' | 'Low' | 'Moderate' | 'High' | 'Forbidden';
  connectedLocations: string[];
  isDiscovered: boolean;
  coordinates: { x: number; y: number };
  ambientWhisper: string;
  icon: string;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  giver: string;
  giverId?: string;
  status: 'active' | 'completed' | 'failed';
  currentStage: number;
  totalStages: number;
  objective: string;
  reward: {
    xp: number;
    gold: number;
    items?: string[];
    affinityReward?: number;
    loreRewardTitle?: string;
  };
}

export interface LoreEntry {
  id: string;
  category: 'World' | 'Creatures' | 'Factions' | 'Arcana' | 'Whispers';
  title: string;
  summary: string;
  details: string;
  isDiscovered: boolean;
  icon: string;
}

export interface GameState {
  player: PlayerCharacter;
  currentLocationId: string;
  visitedLocations: string[];
  history: NarrativeEntry[];
  npcs: Record<string, NPC>;
  activeDialogueNPCId?: string;
  activeCombat?: {
    enemy: Enemy;
    turn: number;
    combatLog: (string | CombatLogEntry)[];
    playerTurn: boolean;
  };
  activeQuests: Quest[];
  discoveredLore: LoreEntry[];
  turnCount: number;
  timeOfDay: 'Dawn' | 'High Sporefall' | 'Dusk-Murmur' | 'Deep Twilight';
  whisperMood: 'Calm' | 'Agitated' | 'Reverberating' | 'Eldritch';
  isAIGenerating: boolean;
  soundEnabled: boolean;
  ambientVolume: number;
}
