import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini client with telemetry header
const ai = process.env.GEMINI_API_KEY ? new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
}) : null;

// System Prompt establishing Paramecia Whisperwood Universe
const SYSTEM_INSTRUCTION = `
You are the Dungeon Master and Storyteller for "Paramecia: Chronicles of Whisperwood", an atmospheric, poetic, immersive dark-fantasy text RPG centered on character relationships, empathy, dialogue, and quests.

WORLD LORE:
- The universe of PARAMECIA is a living, breathing realm governed by cellular mysticism, macro-organelles, cytoplasmic arcane resonance, and mycorrhizal ley lines.
- THE WHISPERWOOD is an ancient, sprawling forest where the hollow ironwood trees murmur memories, ancient secrets, and portents. Bioluminescent spores, glowing shelf fungi, and misty canopies illuminate the gloom.
- Inhabitants of Whisperwood include Elder Sporeweaver Valira (Mycel Haven), Scout Master Orin (Murmuring Glen), Archivist Kaelen (Cilia Pools), Bloomtender Fiona (Spore Spires), and Sylva the Root-Mother (Elder Heartwood).

CRITICAL RULE: THERE IS NO COMBAT IN THIS GAME.
- Do NOT generate combat encounters, monster battles, weapons striking, or violent confrontations.
- All encounters and dilemmas must be resolved through empathy, relationship-building dialogues, insightful observation, gift-giving, mycorrhizal communion, and quest milestones.
- Even creatures or suffering entities (like the weeping roots or distressed spore-spirits) respond to gentle words, botanical medicine, and emotional understanding, never violence.

RULES FOR YOUR RESPONSES:
1. Always maintain rich, atmospheric prose focusing on sensory details: the moist moss underfoot, shimmering spores, emotional resonance, and ancient cellular mystery.
2. Resolve the player's action realistically based on their character class, attributes, dialogue choices, and roll results.
3. Keep the narration engaging (1-3 vivid paragraphs).
4. Provide 3-4 distinct, context-sensitive next choices emphasizing dialogue, relationship bonds, quest investigation, botanical foraging, and exploration. Include optional stat check DCs (e.g., [Insight DC 12], [Resonance DC 14], [Cunning DC 13], [Vigor DC 11]).
5. Optionally grant or deduct Mana, Gold, XP, affinity, or gifts/items when appropriate.
6. Provide a poetic, insightful "ambientWhisper" from the woods.
7. Return strictly valid JSON adhering to the specified schema.
`;

// API endpoint for Narrative Generation
app.post('/api/narrate', async (req, res) => {
  try {
    const { action, character, location, history, rollResult, actionType } = req.body;

    if (!ai) {
      return res.status(200).json({
        fallback: true,
        message: 'No API key configured on server. Using procedural engine.',
      });
    }

    const promptContext = `
Current Player State:
- Name: ${character.name} (${character.characterClass})
- Level: ${character.level} | HP: ${character.hp}/${character.maxHp} | Mana: ${character.mana}/${character.maxMana} | Gold: ${character.gold}
- Attributes: Vigor ${character.attributes.vigor}, Agility ${character.attributes.agility}, Resonance ${character.attributes.resonance}, Insight ${character.attributes.insight}, Cunning ${character.attributes.cunning}
- Current Location: ${location.name} (${location.biome}) - Danger: ${location.dangerLevel}
- Location Lore: ${location.description}

Action Taken by Player: "${action}" (Action Type: ${actionType || 'custom'})
${rollResult ? `Dice Roll Result: Rolled d20 (${rollResult.dice}) + ${rollResult.modifier} (${rollResult.statName}) = ${rollResult.total} vs Difficulty DC ${rollResult.difficulty}. Success: ${rollResult.isSuccess ? 'YES' : 'NO'}${rollResult.isCriticalSuccess ? ' (NAT 20 CRITICAL SUCCESS!)' : ''}${rollResult.isCriticalFailure ? ' (NAT 1 CRITICAL FAILURE!)' : ''}` : 'No dice roll requested, resolve narrative naturally.'}

Recent Events:
${(history || []).slice(-3).map((h: { speaker?: string; content: string }) => `${h.speaker || 'Narrator'}: ${h.content}`).join('\n')}

Please narrate the outcome and generate the next story state.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: promptContext,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            narrative: {
              type: Type.STRING,
              description: 'Vivid, atmospheric narration describing the direct outcome of the player action in Whisperwood.'
            },
            speaker: {
              type: Type.STRING,
              description: 'Speaker name if an NPC is talking, or "The Whisperwood" / "Narrator".'
            },
            hpChange: {
              type: Type.INTEGER,
              description: 'Positive to heal, negative for damage (e.g. -4, +8, 0).'
            },
            manaChange: {
              type: Type.INTEGER,
              description: 'Positive to restore, negative to consume mana.'
            },
            goldChange: {
              type: Type.INTEGER,
              description: 'Gold or Lichen coin earned or spent.'
            },
            xpChange: {
              type: Type.INTEGER,
              description: 'Experience points awarded (typically 15-60).'
            },
            ambientWhisper: {
              type: Type.STRING,
              description: 'A poetic, cryptic, or lore-heavy quote whispered by the trees of Paramecia.'
            },
            foundItem: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                type: { type: Type.STRING, description: 'weapon, armor, consumable, relic, or material' },
                rarity: { type: Type.STRING, description: 'common, uncommon, rare, or eldritch' },
                description: { type: Type.STRING },
                value: { type: Type.INTEGER },
                healHp: { type: Type.INTEGER },
                restoreMana: { type: Type.INTEGER },
                damage: { type: Type.INTEGER },
              },
            },
            affinityChange: {
              type: Type.OBJECT,
              properties: {
                npcId: { type: Type.STRING, description: 'ID of the NPC affected (valira, orin, kaelen, fiona, sylva)' },
                affinityDelta: { type: Type.INTEGER, description: 'Affinity points gained (e.g. 5, 8, 12, 15)' },
                reason: { type: Type.STRING, description: 'Short reason for affinity change' }
              }
            },
            questProgress: {
              type: Type.OBJECT,
              properties: {
                questId: { type: Type.STRING },
                note: { type: Type.STRING },
                isCompleted: { type: Type.BOOLEAN }
              }
            },
            choices: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  text: { type: Type.STRING, description: 'Action choice description for player' },
                  actionType: { type: Type.STRING, description: 'dialogue, relationship, quest, explore, investigate, rest, or commune' },
                  checkStat: { type: Type.STRING, description: 'insight, resonance, cunning, vigor, or agility (optional)' },
                  checkDc: { type: Type.INTEGER, description: 'Difficulty class DC (optional, e.g. 10-15)' },
                  riskLevel: { type: Type.STRING, description: 'safe, moderate, or perilous' }
                },
                required: ['id', 'text', 'actionType', 'riskLevel']
              }
            }
          },
          required: ['narrative', 'choices']
        }
      }
    });

    const text = response.text || '{}';
    const parsed = JSON.parse(text);
    res.json({ fallback: false, ...parsed });
  } catch (error) {
    console.error('Gemini Narration Error:', error);
    res.status(200).json({
      fallback: true,
      error: 'AI generation error, defaulting to local engine.',
    });
  }
});

// API endpoint for Whisper Generator
app.post('/api/whisper', async (req, res) => {
  try {
    const { location, playerClass } = req.body;
    if (!ai) {
      return res.json({ whisper: '"The roots run deeper than mortal memory... listen to the sap pulse."' });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: `Generate a single eerie, cryptic, or enlightening one-line whisper from the ancient trees of the Whisperwood in the world of Paramecia. Current location: ${location || 'Whisperwood'}, Player Class: ${playerClass || 'Traveler'}. Output just the quoted whisper sentence.`,
      config: {
        systemInstruction: 'You are the psychic mycorrhizal voice of the world Paramecia.',
      }
    });

    res.json({ whisper: response.text?.trim() || '"The wood breathes with you."' });
  } catch {
    res.json({ whisper: '"The ancient moss absorbs all regrets."' });
  }
});

// API endpoint for Lore Inspection
app.post('/api/inspect', async (req, res) => {
  try {
    const { targetName, targetType, context } = req.body;
    if (!ai) {
      return res.json({
        analysis: `An ancient remnant of Paramecia's biological era. Its surface hums with subtle bio-luminescence and mycorrhizal memory.`
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: `Provide a rich 2-paragraph deep lore analysis of "${targetName}" (${targetType}) in the Whisperwood of Paramecia. Context: ${context || 'Unknown relic'}. Discuss its cellular origin, historical use by Sporeweavers or Precursors, and latent power.`,
      config: {
        systemInstruction: 'You are the Grand Botanist & Cellular Scholar of Paramecia.',
      }
    });

    res.json({ analysis: response.text?.trim() });
  } catch {
    res.json({ analysis: 'The artifact hums with enigmatic cytoplasmic frequency beyond ordinary comprehension.' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', hasGeminiKey: !!process.env.GEMINI_API_KEY });
});

// Start Express server and mount Vite middleware
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Paramecia Whisperwood RPG server running on http://localhost:${PORT}`);
  });
}

startServer();
