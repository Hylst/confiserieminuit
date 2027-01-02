/* Calculs purs de Confiserie de Minuit, extraits pour les tests. */

export function formatNightClock(nightProgress: number): string {
  const clamped = Math.max(0, Math.min(100, nightProgress));
  const totalMinutes = Math.floor((clamped / 100) * 360);
  const hour24 = (22 + Math.floor(totalMinutes / 60)) % 24;
  const mins = Math.floor((totalMinutes % 60) / 5) * 5;
  return `${hour24.toString().padStart(2, '0')}h${mins.toString().padStart(2, '0')}`;
}

export function getComboMultiplier(combo: number): number {
  return 1 + Math.min(combo, 10) * 0.15;
}

export function getShopUpgradeCost(baseCost: number, costMultiplier: number, level: number): number {
  return Math.round(baseCost * Math.pow(costMultiplier, level));
}

export function getJarUpgradeCost(basePrice: number, level: number): number {
  return Math.round(basePrice * 2.5 * Math.pow(1.65, level - 1));
}

export function getCandyBaseValue(basePrice: number, jarLevel: number): number {
  return Math.round(basePrice * (1 + (jarLevel - 1) * 0.35));
}

export function getCandyShelfPrice(basePrice: number, jarLevel: number, sugarRushActive: boolean): number {
  const base = getCandyBaseValue(basePrice, jarLevel);
  return sugarRushActive ? Math.round(base * 1.5) : base;
}

export function getCandyItemPayment(
  basePrice: number,
  jarLevel: number,
  sugarRushActive: boolean,
  isVip: boolean,
): number {
  const base = getCandyBaseValue(basePrice, jarLevel);
  return Math.round(base * (sugarRushActive ? 1.5 : 1) * (isVip ? 2 : 1));
}

export function getTipAmount(
  itemPayment: number,
  tipMultiplier: number,
  combo: number,
  firefliesLevel: number,
  patience: number,
): number {
  const comboMult = getComboMultiplier(combo);
  const firefliesTipMult = 1 + firefliesLevel * 0.2;
  const speedBonus = patience >= 65 ? 1.25 : 1.0;
  return Math.round(itemPayment * 0.45 * tipMultiplier * comboMult * firefliesTipMult * speedBonus);
}
