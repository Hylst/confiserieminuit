import React from 'react';
import { BookOpen, Sparkles, Volume2, VolumeX, Music, Pause, Play, HeartHandshake, Flame, Info } from 'lucide-react';
import { MoonShardIcon } from './PixelSprites';
import { formatNightClock } from '../utils/gameLogic';

interface TopHudProps {
  nightNumber: number;
  nightProgress: number; // 0 to 100
  shards: number;
  passiveShardsPerSec: number;
  reputation: number;
  combo: number;
  sugarRushActive: boolean;
  cozyZenMode: boolean;
  isPaused: boolean;
  soundEnabled: boolean;
  musicEnabled: boolean;
  affordableUpgradesCount: number;
  onToggleZenMode: () => void;
  onTogglePause: () => void;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onOpenGrimoire: (tab?: 'upgrades' | 'bestiary') => void;
  onOpenInfo: () => void;
}

export const TopHud: React.FC<TopHudProps> = ({
  nightNumber,
  nightProgress,
  shards,
  passiveShardsPerSec,
  reputation,
  combo,
  sugarRushActive,
  cozyZenMode,
  isPaused,
  soundEnabled,
  musicEnabled,
  affordableUpgradesCount,
  onToggleZenMode,
  onTogglePause,
  onToggleSound,
  onToggleMusic,
  onOpenGrimoire,
  onOpenInfo,
}) => {
  const formattedTime = formatNightClock(nightProgress);

  return (
    <header className="relative z-30 wood-panel border-t-0 border-x-0 select-none">
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 px-2 py-1.5 sm:min-h-14 sm:px-3 md:px-5">
        {/* Left: Shop Brand & Lunar Clock */}
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5 md:gap-4">
          <div className="flex items-center gap-2">
            <div className="hidden h-9 w-9 rounded-lg bg-[#2E2344] border-2 border-[#FFB347] items-center justify-center shadow-[0_2px_0_#0B0814] lg:flex">
              <span className="text-lg" aria-hidden="true">🍬</span>
            </div>
            <div>
              <h1 className="sr-only lg:not-sr-only font-display-pixel text-base md:text-lg leading-tight text-[#FFF8E7] tracking-wide">
                Confiserie de Minuit
              </h1>
              <p className="hidden lg:block text-[11px] text-[#C4B5D6] leading-none">
                Échoppe Sucrée des Monstres
              </p>
            </div>
          </div>

          {/* Lunar Clock Pill */}
          <div className="flex items-center gap-1.5 bg-[#150F24] border-2 border-[#4A3869] rounded-lg px-2 sm:px-2.5 py-1 shadow-inner">
            <span className="text-sm" title="Phase de la Nuit" aria-hidden="true">🌙</span>
            <div className="flex flex-col">
              <div className="flex items-center justify-between gap-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#FFB347]">
                  Nuit {nightNumber}
                </span>
                <span className="font-mono-num text-xs font-bold text-[#FFF8E7]">
                  {formattedTime}
                </span>
              </div>
              <div className="w-14 sm:w-20 md:w-28 h-1.5 bg-[#2A1F3D] rounded-full overflow-hidden mt-0.5">
                <div
                  className="h-full bg-gradient-to-r from-[#9D65FF] via-[#FFB347] to-[#FFD166] transition-all duration-300"
                  style={{ width: `${Math.min(100, nightProgress)}%` }}
                />
              </div>
            </div>
            <button
              type="button"
              onClick={onTogglePause}
              title={isPaused ? 'Reprendre la nuit' : 'Mettre en pause'}
              aria-label={isPaused ? 'Reprendre la nuit' : 'Mettre la nuit en pause'}
              aria-pressed={isPaused}
              className="ml-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded hover:bg-[#2E2344] text-[#C4B5D6] hover:text-[#FFF8E7] transition-colors cursor-pointer"
            >
              {isPaused ? <Play className="w-3.5 h-3.5 text-[#4EE29A]" aria-hidden="true" /> : <Pause className="w-3.5 h-3.5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Center: Currency, Combo & Reputation */}
        <div className="flex items-center gap-1.5 md:gap-3">
          {/* Moon Shards Counter */}
          <div
            className={`flex items-center gap-2 bg-[#150F24] border-2 ${
              sugarRushActive ? 'border-[#FFD166] shadow-[0_0_12px_rgba(255,209,102,0.45)]' : 'border-[#4A3869]'
            } rounded-lg px-2 sm:px-3 py-1 transition-all`}
          >
            <MoonShardIcon className="w-5 h-5 shrink-0" />
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-mono-num text-sm md:text-base font-bold text-[#FFD166]">
                  {Math.floor(shards).toLocaleString('fr-FR')}
                </span>
                <span className="text-[10px] uppercase tracking-wider text-[#C4B5D6] hidden md:inline">
                  Éclats
                </span>
              </div>
              {passiveShardsPerSec > 0 && (
                <div className="font-mono-num text-[10px] text-[#4EE29A] leading-none">
                  +{passiveShardsPerSec}/s auto
                </div>
              )}
            </div>
          </div>

          {/* Service Combo Multiplier */}
          <div
            className={`hidden md:flex items-center gap-1.5 bg-[#150F24] border-2 ${
              combo >= 3 ? 'border-[#FFB347] text-[#FFB347]' : 'border-[#4A3869] text-[#C4B5D6]'
            } rounded-lg px-2.5 py-1`}
            title="Combo de service rapide : augmente les pourboires !"
          >
            <Flame className={`w-4 h-4 ${combo >= 2 ? 'text-[#FF9E2C] animate-pulse' : 'text-[#C4B5D6]'}`} aria-hidden="true" />
            <div className="leading-tight">
              <div className="text-[10px] uppercase tracking-wider text-[#C4B5D6]">Combo</div>
              <div className="font-mono-num text-xs font-bold text-[#FFF8E7]">
                x{(1 + Math.min(combo, 10) * 0.15).toFixed(2)}
              </div>
            </div>
          </div>

          {/* Reputation / Satisfaction */}
          <div
            className="hidden lg:flex items-center gap-1.5 bg-[#150F24] border-2 border-[#4A3869] rounded-lg px-2.5 py-1"
            title="Réputation Nocturne de la boutique"
          >
            <Sparkles className="w-4 h-4 text-[#9D65FF]" aria-hidden="true" />
            <div className="leading-tight">
              <div className="text-[10px] uppercase tracking-wider text-[#C4B5D6]">Réputation</div>
              <div className="font-mono-num text-xs font-bold text-[#FFF8E7]">{reputation} ★</div>
            </div>
          </div>
        </div>

        {/* Right: Cozy Zen Toggle, Audio, Bestiary, Grimoire & Info */}
        <div className="flex items-center gap-1 md:gap-2">
          <button
            type="button"
            onClick={onToggleZenMode}
            aria-pressed={cozyZenMode}
            title={
              cozyZenMode
                ? 'Mode Cosy Zen Actif : Les monstres sont très patients (-55% stress)'
                : 'Activer le Mode Cosy Zen pour jouer sans pression'
            }
            className={`pixel-btn flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-semibold cursor-pointer ${
              cozyZenMode
                ? 'bg-[#254238] border-[#4EE29A] text-[#4EE29A]'
                : 'bg-[#261C38] text-[#C4B5D6] hover:text-[#FFF8E7]'
            }`}
          >
            <HeartHandshake className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="sr-only">{cozyZenMode ? 'Désactiver le mode Cosy Zen' : 'Activer le mode Cosy Zen'}</span>
            <span className="hidden xl:inline">{cozyZenMode ? 'Mode Zen Actif' : 'Mode Classique'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleMusic}
            aria-label={musicEnabled ? 'Couper la boîte à musique nocturne' : 'Activer la boîte à musique nocturne'}
            aria-pressed={musicEnabled}
            title={musicEnabled ? 'Couper la boîte à musique nocturne' : 'Activer la boîte à musique nocturne'}
            className={`pixel-btn flex h-11 w-11 items-center justify-center rounded-lg cursor-pointer ${
              musicEnabled ? 'bg-[#3D2963] text-[#FFB347] border-[#FFB347]' : 'bg-[#261C38] text-[#C4B5D6]'
            }`}
          >
            <Music className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Couper les effets sonores' : 'Activer les effets sonores'}
            aria-pressed={soundEnabled}
            title={soundEnabled ? 'Couper les effets sonores' : 'Activer les effets sonores'}
            className="pixel-btn flex h-11 w-11 items-center justify-center rounded-lg bg-[#261C38] text-[#C4B5D6] hover:text-[#FFF8E7] cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-[#4EE29A]" aria-hidden="true" /> : <VolumeX className="w-4 h-4 text-[#FF5263]" aria-hidden="true" />}
          </button>

          <button
            type="button"
            onClick={() => onOpenGrimoire('bestiary')}
            title="Carnet des Clients Monstres"
            aria-label="Carnet des Clients Monstres"
            className="pixel-btn flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg bg-[#261C38] px-2 text-xs font-bold text-[#FFF8E7] cursor-pointer"
          >
            <span aria-hidden="true">🎃</span>
            <span className="hidden md:inline">Clients</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenGrimoire('upgrades')}
            aria-label={`Grimoire des améliorations et recettes${affordableUpgradesCount > 0 ? ` (${affordableUpgradesCount} disponible${affordableUpgradesCount > 1 ? 's' : ''})` : ''}`}
            className="relative pixel-btn flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg bg-gradient-to-b from-[#7E4AE8] to-[#5B2EC2] px-2 text-xs md:text-sm font-bold text-[#FFF8E7] cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-[#FFD166]" aria-hidden="true" />
            <span className="hidden sm:inline">Grimoire</span>
            {affordableUpgradesCount > 0 && (
              <span aria-hidden="true" className=" -top-1.5 -right-1.5 absolute min-w-5 h-5 px-1 rounded-full bg-[#4EE29A] text-[#120E1E] font-mono-num text-[11px] font-extrabold flex items-center justify-center border-2 border-[#120E1E] animate-bounce">
                {affordableUpgradesCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenInfo}
            aria-label="Infos sur le jeu"
            title="Comment ce jeu a été fait"
            className="pixel-btn flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg bg-[#261C38] px-2 text-xs font-bold text-[#C4B5D6] hover:text-[#FFF8E7] cursor-pointer"
          >
            <Info className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Infos</span>
          </button>
        </div>
      </div>
    </header>
  );
};
