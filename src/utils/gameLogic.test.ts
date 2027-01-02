import { describe, expect, it } from "vitest";
import {
  formatNightClock,
  getCandyBaseValue,
  getCandyItemPayment,
  getCandyShelfPrice,
  getComboMultiplier,
  getJarUpgradeCost,
  getShopUpgradeCost,
  getTipAmount,
} from "./gameLogic";

describe("formatNightClock", () => {
  it("va de 22h00 a 04h00 sur une nuit complete", () => {
    expect(formatNightClock(0)).toBe("22h00");
    expect(formatNightClock(25)).toBe("23h30");
    expect(formatNightClock(50)).toBe("01h00");
    expect(formatNightClock(100)).toBe("04h00");
  });

  it("borne les valeurs hors plage", () => {
    expect(formatNightClock(-10)).toBe("22h00");
    expect(formatNightClock(160)).toBe("04h00");
  });

  it("arrondit les minutes au pas de cinq", () => {
    expect(formatNightClock(1)).toBe("22h00");
    expect(formatNightClock(5)).toBe("22h15");
  });
});

describe("getComboMultiplier", () => {
  it("progresse de 15 % par service puis plafonne au dixieme", () => {
    expect(getComboMultiplier(0)).toBe(1);
    expect(getComboMultiplier(4)).toBeCloseTo(1.6, 10);
    expect(getComboMultiplier(10)).toBeCloseTo(2.5, 10);
    expect(getComboMultiplier(40)).toBeCloseTo(2.5, 10);
  });
});

describe("couts d'amelioration", () => {
  it("calcule le cout d'une amelioration de boutique", () => {
    expect(getShopUpgradeCost(30, 1.6, 0)).toBe(30);
    expect(getShopUpgradeCost(30, 1.6, 1)).toBe(48);
    expect(getShopUpgradeCost(100, 1.75, 2)).toBe(Math.round(100 * 1.75 * 1.75));
  });

  it("calcule le cout d'un niveau de bocal", () => {
    expect(getJarUpgradeCost(12, 1)).toBe(30);
    expect(getJarUpgradeCost(12, 2)).toBe(Math.round(12 * 2.5 * 1.65));
    expect(getJarUpgradeCost(16, 1)).toBe(40);
  });
});

describe("valeurs des bonbons", () => {
  it("applique le bonus de niveau du bocal", () => {
    expect(getCandyBaseValue(12, 1)).toBe(12);
    expect(getCandyBaseValue(12, 2)).toBe(Math.round(12 * 1.35));
    expect(getCandyBaseValue(20, 3)).toBe(Math.round(20 * 1.7));
  });

  it("prix affiche sur l'etagere avec Ferveur Sucree", () => {
    expect(getCandyShelfPrice(12, 1, false)).toBe(12);
    expect(getCandyShelfPrice(12, 1, true)).toBe(18);
    expect(getCandyShelfPrice(16, 2, true)).toBe(Math.round(Math.round(16 * 1.35) * 1.5));
  });

  it("paiement d'un bonbon avec Ferveur Sucree et client VIP", () => {
    expect(getCandyItemPayment(12, 1, false, false)).toBe(12);
    expect(getCandyItemPayment(12, 1, true, false)).toBe(18);
    expect(getCandyItemPayment(12, 1, false, true)).toBe(24);
    expect(getCandyItemPayment(12, 1, true, true)).toBe(36);
  });
});

describe("getTipAmount", () => {
  it("calcule le pourboire avec multiplicateur de monstre, combo, lucioles et patience", () => {
    expect(getTipAmount(100, 1, 0, 0, 50)).toBe(45);
    expect(getTipAmount(100, 2, 4, 0, 50)).toBe(Math.round(100 * 0.45 * 2 * 1.6));
    expect(getTipAmount(100, 1, 0, 0, 65)).toBe(Math.round(100 * 0.45 * 1.25));
    expect(getTipAmount(100, 1, 0, 5, 80)).toBe(Math.round(100 * 0.45 * 2 * 1.25));
  });

  it("donne un pourboire plus eleve avec un combo et une patience haute", () => {
    expect(getTipAmount(50, 1.5, 3, 2, 90)).toBeGreaterThan(getTipAmount(50, 1.5, 0, 0, 40));
  });
});
