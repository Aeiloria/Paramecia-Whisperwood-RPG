import React from 'react';
import { LocationNode } from '../types/game';
import { WHISPERWOOD_LOCATIONS } from '../data/parameciaLore';
import { 
  X, MapPin, Compass, AlertTriangle, ShieldCheck, 
  ArrowRight, Trees, Mountain, Droplets, Home, Flame, Landmark, Skull
} from 'lucide-react';
import { audio } from '../utils/audio';

interface MapModalProps {
  currentLocationId: string;
  visitedLocationIds: string[];
  isOpen: boolean;
  onClose: () => void;
  onTravel: (locationId: string) => void;
}

export const MapModal: React.FC<MapModalProps> = ({
  currentLocationId,
  visitedLocationIds,
  isOpen,
  onClose,
  onTravel,
}) => {
  if (!isOpen) return null;

  const currentLoc = WHISPERWOOD_LOCATIONS[currentLocationId];
  const allLocations = Object.values(WHISPERWOOD_LOCATIONS);

  const getLocationIcon = (iconName: string) => {
    switch (iconName) {
      case 'Home': return <Home className="w-4 h-4" />;
      case 'Trees': return <Trees className="w-4 h-4" />;
      case 'Droplets': return <Droplets className="w-4 h-4" />;
      case 'Mountain': return <Mountain className="w-4 h-4" />;
      case 'Skull': return <Skull className="w-4 h-4" />;
      case 'Landmark': return <Landmark className="w-4 h-4" />;
      case 'Flame': return <Flame className="w-4 h-4" />;
      default: return <Compass className="w-4 h-4" />;
    }
  };

  const getDangerColor = (danger: LocationNode['dangerLevel']) => {
    switch (danger) {
      case 'Safe': return 'text-emerald-400 bg-emerald-950/80 border-emerald-700/60';
      case 'Low': return 'text-teal-400 bg-teal-950/80 border-teal-700/60';
      case 'Moderate': return 'text-amber-400 bg-amber-950/80 border-amber-700/60';
      case 'High': return 'text-orange-400 bg-orange-950/80 border-orange-700/60';
      case 'Forbidden': return 'text-rose-400 bg-rose-950/80 border-rose-700/60';
      default: return 'text-zinc-400 bg-zinc-800 border-zinc-700';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-6 overflow-y-auto">
      <div className="bg-zinc-950 border border-zinc-800 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/60">
          <div className="flex items-center gap-2.5">
            <Compass className="w-5 h-5 text-teal-400" />
            <h2 className="text-lg font-bold text-zinc-100">Topography of Whisperwood</h2>
          </div>

          <button
            onClick={() => { audio.playClick(); onClose(); }}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Stylized Visual Map Board */}
          <div className="relative w-full h-80 sm:h-96 rounded-2xl bg-zinc-900/90 border border-zinc-800 overflow-hidden p-4 shadow-inner bg-[radial-gradient(#1f2937_1px,transparent_1px)] [background-size:16px_16px]">
            {/* Ambient Background Grid & Forest Glow */}
            <div className="absolute inset-0 bg-gradient-to-tr from-emerald-950/20 via-transparent to-indigo-950/20 pointer-events-none" />

            {/* Connecting paths */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none stroke-zinc-700/50 stroke-dasharray-4 stroke-2">
              <line x1="20%" y1="50%" x2="42%" y2="35%" />
              <line x1="20%" y1="50%" x2="38%" y2="75%" />
              <line x1="42%" y1="35%" x2="65%" y2="22%" />
              <line x1="42%" y1="35%" x2="60%" y2="65%" />
              <line x1="65%" y1="22%" x2="82%" y2="30%" />
              <line x1="38%" y1="75%" x2="60%" y2="65%" />
              <line x1="60%" y1="65%" x2="88%" y2="70%" />
              <line x1="82%" y1="30%" x2="88%" y2="70%" />
            </svg>

            {/* Location Pins */}
            {allLocations.map((loc) => {
              const isCurrent = loc.id === currentLocationId;
              const isConnected = currentLoc?.connectedLocations.includes(loc.id);

              return (
                <div
                  key={loc.id}
                  style={{ left: `${loc.coordinates.x}%`, top: `${loc.coordinates.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer"
                  onClick={() => {
                    if (isConnected) {
                      audio.playClick();
                      onTravel(loc.id);
                      onClose();
                    }
                  }}
                >
                  <div className={`relative p-2.5 rounded-xl border flex items-center justify-center transition-all ${
                    isCurrent
                      ? 'bg-emerald-500 text-zinc-950 ring-4 ring-emerald-500/30 scale-110 shadow-[0_0_20px_rgba(16,185,129,0.5)] z-20'
                      : isConnected
                      ? 'bg-zinc-800 hover:bg-emerald-950 text-emerald-300 border-emerald-600/70 hover:scale-105 shadow-md z-10'
                      : 'bg-zinc-900 text-zinc-500 border-zinc-800 opacity-80'
                  }`}>
                    {getLocationIcon(loc.icon)}
                  </div>

                  {/* Tooltip on pin */}
                  <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 hidden group-hover:flex flex-col items-center bg-zinc-950 border border-zinc-700 px-3 py-1.5 rounded-lg text-xs whitespace-nowrap shadow-xl z-30 pointer-events-none">
                    <span className="font-bold text-zinc-100">{loc.name}</span>
                    <span className="text-[10px] text-zinc-400">{loc.dangerLevel} Danger</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Location Explorer List */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
              Connected Destinations from {currentLoc.name}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentLoc.connectedLocations.map((locId) => {
                const targetLoc = WHISPERWOOD_LOCATIONS[locId];
                if (!targetLoc) return null;

                return (
                  <div
                    key={locId}
                    className="p-4 rounded-xl bg-zinc-900/80 border border-zinc-800 hover:border-emerald-700/60 flex flex-col justify-between transition group"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <h4 className="text-sm font-bold text-zinc-100 group-hover:text-emerald-300 transition">
                          {targetLoc.name}
                        </h4>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${getDangerColor(targetLoc.dangerLevel)}`}>
                          {targetLoc.dangerLevel}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-300 font-serif line-clamp-2 leading-relaxed">
                        {targetLoc.description}
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        audio.playClick();
                        onTravel(targetLoc.id);
                        onClose();
                      }}
                      className="mt-3 flex items-center justify-center gap-1.5 w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition shadow-sm"
                    >
                      <span>Venture to {targetLoc.name}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
