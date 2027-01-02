import React from 'react';
import { ActiveCustomer, CandyId, CandyJarState } from '../types/game';
import { CANDY_DEFINITIONS } from '../data/gameData';
import { ApothecaryJarSprite } from './PixelSprites';
import { ArrowUpCircle, Lock, PlusCircle, Sparkles } from 'lucide-react';
import { getCandyShelfPrice, getJarUpgradeCost } from '../utils/gameLogic';

interface CandyShelfProps {
  jars: Record<CandyId, CandyJarState>;
  customers: (ActiveCustomer | null)[];
  selectedCandy: CandyId | null;
  shards: number;
  sugarRushActive: boolean;
  onJarClick: (candyId: CandyId) => void;
  onManualBrewJar: (candyId: CandyId, e: React.MouseEvent) => void;
  onUnlockJar: (candyId: CandyId, e: React.MouseEvent) => void;
  onUpgradeJarLevel: (candyId: CandyId, e: React.MouseEvent) => void;
}

export const CandyShelf: React.FC<CandyShelfProps> = ({
  jars,
  customers,
  selectedCandy,
  shards,
  sugarRushActive,
  onJarClick,
  onManualBrewJar,
  onUnlockJar,
  onUpgradeJarLevel,
}) => {
  // Count how many waiting customer orders currently need each candy
  const demandByCandy: Record<CandyId, number> = {
    spectral_lollipop: 0,
    gummy_eyeball: 0,
    pumpkin_caramel: 0,
    bone_crunch: 0,
    bat_licorice: 0,
    midnight_star: 0,
  };

  customers.forEach((c) => {
    if (c && c.status === 'waiting') {
      c.orders.forEach((o) => {
        if (!o.fulfilled) {
          demandByCandy[o.candyId] = (demandByCandy[o.candyId] || 0) + 1;
        }
      });
    }
  });

  return (
    <section className="relative z-20 bg-[#171126] border-t-2 border-[#4A3869] px-2 sm:px-2.5 md:px-6 py-2 sm:py-2.5 select-none">
      <div className="max-w-6xl mx-auto grid grid-cols-3 sm:grid-cols-6 gap-1.5 sm:gap-2 md:gap-3">
        {CANDY_DEFINITIONS.map((candy) => {
          const jar = jars[candy.id];
          const isSelected = selectedCandy === candy.id;
          const demandCount = demandByCandy[candy.id] || 0;

          // Effective price calculation
          const effectivePrice = getCandyShelfPrice(candy.basePrice, jar.level, sugarRushActive);
          const upgradeCost = getJarUpgradeCost(candy.basePrice, jar.level);
          const canAffordUpgrade = shards >= upgradeCost;
          const canAffordUnlock = shards >= candy.unlockCost;

          return (
            <div
              key={candy.id}
              className={`group relative rounded-xl border-2 p-0.5 sm:p-2 flex flex-col items-center justify-between transition-all ${
                !jar.unlocked
                  ? 'bg-[#150F22]/90 border-dashed border-[#4A3869]/70 hover:border-[#9D65FF]'
                  : isSelected
                  ? 'wood-panel border-[#FFD166] ring-2 ring-[#FFD166]/60 -translate-y-1'
                  : demandCount > 0
                  ? 'wood-panel border-[#4EE29A] shadow-[0_0_14px_rgba(78,226,154,0.22)] hover:-translate-y-1'
                  : 'wood-panel hover:border-[#8D6BCE] hover:-translate-y-0.5'
              }`}
            >
              {/* Top Row: Keyboard Shortcut & Demand Indicator */}
              <div className="w-full flex items-center justify-between gap-1 z-10 px-0.5 sm:px-0">
                <span className="keyboard-only px-1.5 py-0.5 rounded bg-[#120E1E] border border-[#4A3869] font-mono-num text-[10px] font-bold text-[#C4B5D6]">
                  [{candy.shortcutKey}]
                </span>

                {jar.unlocked && demandCount > 0 ? (
                  <span className="px-1.5 py-0.5 rounded-full bg-[#4EE29A] text-[#120E1E] font-mono-num text-[10px] font-extrabold flex items-center gap-0.5 animate-pulse shadow">
                    <Sparkles className="w-2.5 h-2.5" aria-hidden="true" /> Demandé x{demandCount}
                  </span>
                ) : jar.unlocked ? (
                  <span className="font-mono-num text-[10px] font-bold text-[#FFD166] bg-[#120E1E]/80 px-1.5 py-0.5 rounded border border-[#FFB347]/30">
                    {effectivePrice} 🪙
                  </span>
                ) : (
                  <span className="text-[10px] font-bold text-[#9D65FF] uppercase">Recette</span>
                )}
              </div>

              {/* Center: clickable jar (serve or unlock) */}
              <button
                type="button"
                onClick={() => onJarClick(candy.id)}
                aria-label={
                  jar.unlocked
                    ? `Servir : ${jar.stock}/${jar.maxStock} ${candy.shortName}`
                    : `Débloquer ${candy.shortName} pour ${candy.unlockCost} éclats`
                }
                className="flex w-full flex-col items-center rounded-lg py-0.5 cursor-pointer"
              >
                <div className="my-0.5 relative flex flex-col items-center">
                  <ApothecaryJarSprite
                    candyId={candy.id}
                    stock={jar.stock}
                    maxStock={jar.maxStock}
                    unlocked={jar.unlocked}
                    colorPrimary={candy.colorPrimary}
                  />

                  {/* Stock Pill Overlaid at Jar Base */}
                  {jar.unlocked && (
                    <div
                      className={`-mt-2 z-10 px-2 py-0.2 rounded-full border font-mono-num text-[11px] font-extrabold shadow ${
                        jar.stock === 0
                          ? 'bg-[#FF5263] border-[#FFF8E7] text-[#FFF8E7] animate-bounce'
                          : jar.stock <= 2
                          ? 'bg-[#FFAA33] border-[#120E1E] text-[#120E1E]'
                          : 'bg-[#150F24] border-[#4A3869] text-[#FFF8E7]'
                      }`}
                    >
                      {jar.stock}/{jar.maxStock}
                    </div>
                  )}
                </div>

                {' '}
                {/* Candy Name & Auto-Refill Bar */}
                <div className="w-full text-center mt-0.5">
                  <div className="font-display-pixel text-[11px] sm:text-xs md:text-sm font-bold text-[#FFF8E7] truncate">
                    {candy.shortName}
                  </div>

                  {jar.unlocked && (
                    <div className="w-full h-1.5 bg-[#120E1E] rounded-full overflow-hidden mt-1 border border-[#4A3869]/50">
                      <div
                        className="h-full transition-all duration-150"
                        style={{
                          width: `${jar.stock >= jar.maxStock ? 100 : jar.brewProgress}%`,
                          backgroundColor: candy.colorPrimary,
                        }}
                      />
                    </div>
                  )}
                </div>
              </button>

              {/* Action Row: Manual Brew + Upgrade Level, or Unlock Button */}
              {jar.unlocked ? (
                <div className="mt-1 grid w-full grid-cols-2 gap-0.5 sm:gap-1">
                  <button
                    type="button"
                    onClick={(e) => onManualBrewJar(candy.id, e)}
                    disabled={jar.stock >= jar.maxStock}
                    title="Brasser manuellement un bonbon immédiatement"
                    aria-label={`Brasser manuellement ${candy.shortName}`}
                    className={`flex min-h-11 min-w-11 items-center justify-center gap-0.5 rounded border px-0.5 py-1 text-[10px] font-bold transition-colors ${
                      jar.stock < jar.maxStock
                        ? 'bg-[#261C38] hover:bg-[#382952] border-[#6C5396] text-[#4EE29A] cursor-pointer'
                        : 'bg-[#161021] border-[#2E2344] text-[#C4B5D6]/40 cursor-not-allowed'
                    }`}
                  >
                    <PlusCircle className="h-4 w-4 shrink-0 sm:h-3 sm:w-3" aria-hidden="true" />
                    <span className="hidden sm:inline">Brasser</span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => onUpgradeJarLevel(candy.id, e)}
                    disabled={!canAffordUpgrade}
                    title={`Améliorer la recette au Niv.${jar.level + 1} (+35% prix de vente & recharge le bocal)`}
                    aria-label={`Améliorer ${candy.shortName}, niveau ${jar.level + 1} : ${upgradeCost} 🪙`}
                    className={`flex min-h-11 min-w-11 items-center justify-center gap-0.5 rounded border px-0.5 py-1 font-mono-num text-[10px] font-bold transition-colors ${
                      canAffordUpgrade
                        ? 'bg-[#3B285E] hover:bg-[#4F367E] border-[#FFB347] text-[#FFD166] cursor-pointer'
                        : 'bg-[#161021] border-[#2E2344] text-[#C4B5D6]/40 cursor-not-allowed'
                    }`}
                  >
                    <ArrowUpCircle className="hidden h-3 w-3 shrink-0 sm:block" aria-hidden="true" />
                    <span>{upgradeCost} 🪙</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={(e) => onUnlockJar(candy.id, e)}
                  disabled={!canAffordUnlock}
                  aria-label={`Débloquer ${candy.unlockCost} 🪙 pour ${candy.name}`}
                  className={`mt-1 flex min-h-11 w-full items-center justify-center gap-1 rounded-lg border-2 px-1 py-1 font-mono-num text-[10px] sm:text-xs font-extrabold transition-all ${
                    canAffordUnlock
                      ? 'bg-gradient-to-r from-[#7E4AE8] to-[#9D65FF] border-[#FFD166] text-[#FFF8E7] shadow-[0_2px_0_#0B0814] cursor-pointer animate-pulse'
                      : 'bg-[#1D152E] border-[#4A3869] text-[#C4B5D6]/60 cursor-not-allowed'
                  }`}
                >
                  <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">Débloquer</span>{' '}
                  <span>{candy.unlockCost} 🪙</span>
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
