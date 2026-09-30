import React, { useEffect, useState } from 'react';
import { DiceRollResult } from '../types/game';
import { Dices, Sparkles, AlertOctagon, CheckCircle } from 'lucide-react';
import { audio } from '../utils/audio';
import confetti from 'canvas-confetti';

interface DiceRollOverlayProps {
  rollResult: DiceRollResult | null;
  onComplete: () => void;
}

export const DiceRollOverlay: React.FC<DiceRollOverlayProps> = ({
  rollResult,
  onComplete,
}) => {
  const [displayNumber, setDisplayNumber] = useState(1);
  const [isRolling, setIsRolling] = useState(true);

  useEffect(() => {
    if (!rollResult) return;

    setIsRolling(true);
    audio.playDiceRoll();

    let count = 0;
    const maxRolls = 14;
    const interval = setInterval(() => {
      setDisplayNumber(Math.floor(Math.random() * 20) + 1);
      count++;

      if (count >= maxRolls) {
        clearInterval(interval);
        setDisplayNumber(rollResult.dice);
        setIsRolling(false);

        if (rollResult.isCriticalSuccess) {
          audio.playCriticalSuccess();
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#10B981', '#34D399', '#FBBF24', '#60A5FA'],
          });
        } else if (rollResult.isCriticalFailure) {
          audio.playFailure();
        } else if (rollResult.isSuccess) {
          audio.playClick();
        } else {
          audio.playFailure();
        }

        const timer = setTimeout(() => {
          onComplete();
        }, 2200);

        return () => clearTimeout(timer);
      }
    }, 60);

    return () => clearInterval(interval);
  }, [rollResult, onComplete]);

  if (!rollResult) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-150">
      <div className="bg-zinc-950 border border-zinc-700/80 rounded-3xl p-6 sm:p-8 max-w-sm w-full text-center space-y-5 shadow-[0_0_50px_rgba(0,0,0,0.8)] relative overflow-hidden">
        {/* Glow backdrop */}
        <div className={`absolute -inset-4 opacity-20 blur-2xl pointer-events-none ${
          rollResult.isCriticalSuccess
            ? 'bg-amber-400'
            : rollResult.isCriticalFailure
            ? 'bg-rose-600'
            : rollResult.isSuccess
            ? 'bg-emerald-500'
            : 'bg-zinc-600'
        }`} />

        {/* Reason / Action check header */}
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-zinc-400">
            Resolving Paramecian Fate
          </span>
          <h3 className="text-base font-bold text-zinc-100 mt-0.5 line-clamp-1">
            {rollResult.reason || 'Attribute Check'}
          </h3>
        </div>

        {/* 3D Dice Face */}
        <div className="relative py-4 flex items-center justify-center">
          <div className={`w-28 h-28 rounded-2xl flex flex-col items-center justify-center border-2 transition-all duration-300 shadow-2xl ${
            isRolling
              ? 'bg-zinc-900 border-zinc-600 animate-spin text-zinc-300 scale-100'
              : rollResult.isCriticalSuccess
              ? 'bg-gradient-to-br from-amber-950 to-amber-900 border-amber-400 text-amber-300 scale-110 shadow-[0_0_30px_rgba(245,158,11,0.5)]'
              : rollResult.isCriticalFailure
              ? 'bg-gradient-to-br from-rose-950 to-rose-900 border-rose-500 text-rose-300 scale-110 shadow-[0_0_30px_rgba(244,63,94,0.5)]'
              : rollResult.isSuccess
              ? 'bg-gradient-to-br from-emerald-950 to-emerald-900 border-emerald-500 text-emerald-300 scale-105 shadow-[0_0_25px_rgba(16,185,129,0.4)]'
              : 'bg-zinc-900 border-zinc-700 text-zinc-400 scale-100'
          }`}>
            <span className="text-4xl font-extrabold font-mono tracking-tighter">
              {displayNumber}
            </span>
            <span className="text-[10px] uppercase font-bold tracking-wider opacity-75 mt-0.5">
              d20
            </span>
          </div>
        </div>

        {/* Breakdown details */}
        {!isRolling && (
          <div className="space-y-3 animate-in fade-in slide-in-from-bottom-2">
            <div className="p-3 rounded-xl bg-zinc-900/90 border border-zinc-800 text-xs font-mono flex items-center justify-center gap-2">
              <span className="text-zinc-400">Roll: {rollResult.dice}</span>
              <span className="text-zinc-600">+</span>
              <span className="text-emerald-400">{rollResult.modifier >= 0 ? `+${rollResult.modifier}` : rollResult.modifier} [{rollResult.statName}]</span>
              <span className="text-zinc-600">=</span>
              <span className="text-base font-bold text-zinc-100">{rollResult.total}</span>
              {rollResult.difficulty && (
                <span className="text-zinc-400">vs DC {rollResult.difficulty}</span>
              )}
            </div>

            {/* Verdict Banner */}
            <div className={`p-2.5 rounded-xl text-xs font-bold uppercase tracking-wider ${
              rollResult.isCriticalSuccess
                ? 'bg-amber-950/80 border border-amber-500 text-amber-300'
                : rollResult.isCriticalFailure
                ? 'bg-rose-950/80 border border-rose-500 text-rose-300'
                : rollResult.isSuccess
                ? 'bg-emerald-950/80 border border-emerald-600 text-emerald-300'
                : 'bg-zinc-900 border border-zinc-700 text-zinc-400'
            }`}>
              {rollResult.isCriticalSuccess
                ? '★ Natural 20 Critical Triumph! ★'
                : rollResult.isCriticalFailure
                ? '☠ Natural 1 Critical Failure! ☠'
                : rollResult.isSuccess
                ? '✓ Action Check Succeeded'
                : '✗ Action Check Failed'}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
