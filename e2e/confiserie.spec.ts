import { expect, test, type Browser, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function expectCleanAxe(page: Page, label: string) {
  const results = await new AxeBuilder({ page }).analyze();
  const summary = results.violations
    .map((violation) => `${violation.id}(${violation.nodes.length}: ${violation.nodes.slice(0, 2).map((node) => node.target.join(" ")).join(" | ")})`)
    .join(", ");
  expect(summary, `violations axe sur ${label}`).toBe("");
}

async function expectNoHorizontalOverflow(page: Page, label: string) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow, `debordement horizontal sur ${label}`).toBeLessThanOrEqual(1);
}

async function expectTargetsAtLeast44(page: Page, label: string) {
  const small = await page.evaluate(() => {
    const selector = 'button, a[href], input, select, textarea, [role="button"], summary, [tabindex]:not([tabindex="-1"])';
    return [...document.querySelectorAll(selector)].flatMap((element) => {
      if (element.closest('[inert], [aria-hidden="true"]')) return [];
      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      if (rect.width < 1 || rect.height < 1 || style.display === "none" || style.visibility === "hidden") return [];
      if (element.checkVisibility && !element.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return [];
      if (Math.round(rect.width) >= 44 && Math.round(rect.height) >= 44) return [];
      const label = (element.getAttribute("aria-label") || element.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40);
      return [`${label} ${Math.round(rect.width)}x${Math.round(rect.height)}`];
    });
  });
  expect(small, `commandes sous 44 px sur ${label}`).toEqual([]);
}

async function mobileContext(browser: Browser, width: number, height: number) {
  return browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, reducedMotion: "reduce" });
}

test("jour, clients visibles et service au doigt sur trois formats", async ({ browser }) => {
  for (const [width, height] of [
    [390, 844],
    [320, 568],
    [844, 390],
  ] as const) {
    const context = await mobileContext(browser, width, height);
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("console", (message) => { if (message.type() === "error") errors.push(message.text().slice(0, 140)); });
    page.on("pageerror", (error) => errors.push(String(error).slice(0, 140)));
    await page.goto("./", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { level: 1, name: "Confiserie de Minuit" })).toBeAttached();
    await expect(page.getByRole("main")).toHaveCount(1);
    await expectCleanAxe(page, `jour ${width}x${height}`);
    await expectNoHorizontalOverflow(page, `jour ${width}x${height}`);
    await expectTargetsAtLeast44(page, `jour ${width}x${height}`);

    const layout = await page.evaluate(() => {
      const stage = document.querySelector("section");
      const header = document.querySelector("header");
      const headerButtons = [...document.querySelectorAll("header button")].map((button) => {
        const rect = button.getBoundingClientRect();
        return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom };
      });
      return {
        stageHeight: stage ? Math.round(stage.getBoundingClientRect().height) : 0,
        headerRight: header ? Math.round(header.getBoundingClientRect().right) : 0,
        viewportWidth: window.innerWidth,
        headerButtons,
        customers: document.querySelectorAll('[data-testid="customer-slot"]').length,
      };
    });
    expect(layout.stageHeight, `etage clients visible ${width}x${height}`).toBeGreaterThanOrEqual(190);
    expect(layout.customers, `clients presents ${width}x${height}`).toBeGreaterThanOrEqual(1);
    expect(layout.headerButtons.every((button) => button.left >= -1 && button.right <= layout.viewportWidth + 1), `commandes d'en-tete visibles ${width}x${height}`).toBe(true);

    const jarLabelsBefore = await page.locator('button[aria-label^="Servir :"]').evaluateAll((buttons) => buttons.map((button) => button.getAttribute("aria-label")));
    expect(jarLabelsBefore.length).toBe(4);
    await page.locator('button[aria-label^="Servir "]:not([aria-label^="Servir : "])').first().click();
    await expect.poll(async () => {
      const after = await page.locator('button[aria-label^="Servir :"]').evaluateAll((buttons) => buttons.map((button) => button.getAttribute("aria-label")));
      return after.join("|") !== jarLabelsBefore.join("|");
    }, { message: `le service au doigt diminue un stock ${width}x${height}` }).toBe(true);

    await page.getByRole("button", { name: "Mettre la nuit en pause" }).click();
    await expect(page.getByRole("button", { name: "Reprendre la nuit" })).toHaveAttribute("aria-pressed", "true");
    await expectNoHorizontalOverflow(page, `pause ${width}x${height}`);
    expect(errors, `erreurs console ${width}x${height}`).toEqual([]);
    await context.close();
  }
});

test("grimoire et infos accessibles et sans debordement en 390 et 320", async ({ browser }) => {
  for (const [width, height] of [
    [390, 844],
    [320, 568],
  ] as const) {
    const context = await mobileContext(browser, width, height);
    const page = await context.newPage();
    await page.goto("./", { waitUntil: "domcontentloaded" });
    await expectCleanAxe(page, `accueil ${width}x${height}`);

    await page.getByRole("button", { name: /Grimoire des améliorations/ }).click();
    const grimoire = page.getByRole("dialog", { name: /Grimoire de l/ });
    await expect(grimoire).toBeVisible();
    await expectCleanAxe(page, `grimoire ${width}x${height}`);
    await expectTargetsAtLeast44(page, `grimoire ${width}x${height}`);
    await expectNoHorizontalOverflow(page, `grimoire ${width}x${height}`);
    const drawerOverflow = await page.evaluate(() => {
      const drawer = document.querySelector('[role="dialog"]');
      const body = drawer?.querySelector('[role="region"]');
      return { drawer: drawer ? drawer.scrollWidth - drawer.clientWidth : 0, body: body ? body.scrollWidth - body.clientWidth : 0 };
    });
    expect(drawerOverflow, `contenu du grimoire dans le panneau ${width}x${height}`).toEqual({ drawer: 0, body: 0 });

    await grimoire.getByRole("button", { name: /Monstres/ }).click();
    await expectCleanAxe(page, `bestiaire ${width}x${height}`);
    await expectTargetsAtLeast44(page, `bestiaire ${width}x${height}`);
    await grimoire.getByRole("button", { name: /Améliorations/ }).click();
    await grimoire.getByRole("button", { name: "Fermer le grimoire" }).click();
    await expect(grimoire).toHaveCount(0);

    await page.getByRole("button", { name: "Infos sur le jeu" }).click();
    const info = page.getByRole("dialog", { name: /Comment Confiserie de Minuit a été fait/ });
    await expect(info).toBeVisible();
    await expectCleanAxe(page, `infos ${width}x${height}`);
    await expectTargetsAtLeast44(page, `infos ${width}x${height}`);
    await info.getByRole("button", { name: "Fermer", exact: true }).last().click();
    await expect(info).toHaveCount(0);
    await context.close();
  }
});

test("bureau 1440 : libelles accessibles et grimoire sans violation", async ({ page }) => {
  await page.goto("./", { waitUntil: "domcontentloaded" });
  await expectCleanAxe(page, "accueil 1440");
  await expectTargetsAtLeast44(page, "accueil 1440");
  await page.getByRole("button", { name: /Grimoire des améliorations/ }).click();
  await expect(page.getByRole("dialog", { name: /Grimoire de l/ })).toBeVisible();
  await expectCleanAxe(page, "grimoire 1440");
  await expectTargetsAtLeast44(page, "grimoire 1440");
});
