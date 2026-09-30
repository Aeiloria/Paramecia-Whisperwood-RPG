import { CharacterAttributes, DiceRollResult } from '../types/game';

export function calculateModifier(statValue: number): number {
  return Math.floor((statValue - 10) / 2);
}

export function rollD20(
  statName: keyof CharacterAttributes,
  attributes: CharacterAttributes,
  difficulty: number = 10,
  reason: string = 'Action Check'
): DiceRollResult {
  const dice = Math.floor(Math.random() * 20) + 1;
  const statVal = attributes[statName] || 10;
  const modifier = calculateModifier(statVal);
  const total = dice + modifier;

  const isCriticalSuccess = dice === 20;
  const isCriticalFailure = dice === 1;
  const isSuccess = isCriticalSuccess || (!isCriticalFailure && total >= difficulty);

  return {
    dice,
    modifier,
    statName: statName.toUpperCase(),
    total,
    difficulty,
    isSuccess,
    isCriticalSuccess,
    isCriticalFailure,
    reason,
  };
}

export function rollDamage(baseDamage: number, modifier: number = 0): number {
  const variance = Math.floor(Math.random() * 5) - 2; // -2 to +2
  return Math.max(1, baseDamage + modifier + variance);
}
