import { describe, expect, it } from "vitest";
import fs from "node:fs";

const ui = (name: string): string => fs.readFileSync(new URL(`../ui/${name}`, import.meta.url), "utf8");

describe("RWD game UI (game/ui)", () => {
  it("index.html follows responsive + a11y best practices", () => {
    const html = ui("index.html");
    expect(html).toContain('name="viewport"');
    expect(html).toContain('lang="zh-Hant"');
    expect(html).toContain("./styles.css");
    expect(html).toContain('type="module" src="./app.js"');
    expect(html).toContain("skip-link");
    expect(html).toContain("<main");
    expect(html).toContain("<dialog");
    expect(html).toContain('id="btn-save"');
    expect(html).toContain('id="btn-load"');
    expect(html).toContain('id="btn-daily"');
    expect(html).toContain('id="quests"');
    expect(html).toContain('id="btn-collection"');
    expect(html).toContain('id="collection"');
    expect(html).toContain('id="btn-hero"');
    expect(html).toContain('id="hero-panel"');
    expect(html).toContain('id="btn-expedition"');
    expect(html).toContain('id="expedition-panel"');
    expect(html).toContain('id="btn-memory"');
    expect(html).toContain('id="memory-panel"');
    expect(html).toContain('id="btn-achievements"');
    expect(html).toContain('id="achievement-panel"');
    expect(html).toContain('id="btn-gacha"');
    expect(html).toContain('id="gacha-panel"');
    expect(html).toContain('rel="manifest"');
    expect(html).toContain('name="theme-color"');
    expect(html).toContain('id="difficulty-group"');
    expect(html).toContain('data-difficulty="nightmare"');
    expect(html).toContain('id="card-dialog"');
    expect(html).toContain('id="card-dialog-title"');
    expect(html).toContain('id="card-detail"');
  });

  it("styles.css is mobile-first RWD with accessibility hooks", () => {
    const css = ui("styles.css");
    expect(css).toContain("@media (min-width: 720px)");
    expect(css).toContain("@media (min-width: 1100px)");
    expect(css).toContain("clamp(");
    expect(css).toContain("scroll-snap-type");
    expect(css).toContain("prefers-reduced-motion");
    expect(css).toContain("prefers-color-scheme");
    expect(css).toContain(":focus-visible");
    expect(css).toContain("min-height: 44px");
    expect(css).toContain("@keyframes float-up");
    expect(css).toContain("@keyframes card-play");
    expect(css).toContain(".floater");
    expect(css).toContain(".achievement");
    expect(css).toContain(".achievement.earned");
    expect(css).toContain(".gacha-card");
    expect(css).toContain('.gacha-card[data-rarity="聖典"]');
    expect(css).toContain(".card-wrap");
    expect(css).toContain(".card-info");
    expect(css).toContain(".card-dialog");
    expect(css).toContain(".card-detail");
  });

  it("app.js drives the engine and spirit from the compiled UI bundle", () => {
    const js = ui("app.js");
    expect(js).toContain("./dist/game/src/engine.js");
    expect(js).toContain("./dist/game/src/omni-spirit.js");
    expect(js).toContain("suggestBestPlay");
    expect(js).toContain("spiritGuide");
    expect(js).toContain("autoPlayTurn");
    expect(js).toContain("localStorage");
    expect(js).toContain("OmniCardGame.fromJSON");
    expect(js).toContain("loadSpiritMemory");
    expect(js).toContain("dailyQuests");
    expect(js).toContain("availableQuests");
    expect(js).toContain("questProgress");
    expect(js).toContain('createElement("progress")');
    expect(js).toContain("explainCard");
    expect(js).toContain("showCardDetail");
    expect(js).toContain("showModal");
    expect(js).toContain('card-info');
    expect(js).toContain("synthesizeCard");
    expect(js).toContain("proficiencyRank");
    expect(js).toContain("ALL_CARDS");
    expect(js).toContain("buyTalent");
    expect(js).toContain("equipRelic");
    expect(js).toContain("upgradeRelic");
    expect(js).toContain("chooseClass");
    expect(js).toContain("availableExpeditions");
    expect(js).toContain("startExpedition");
    expect(js).toContain("serviceWorker");
    expect(js).toContain("difficulty");
    expect(js).toContain("spiritMemoryStats");
    expect(js).toContain("spiritRecommendLoadout");
    expect(js).toContain("resetSpiritMemory");
    expect(js).toContain("spawnFloater");
    expect(js).toContain("ACHIEVEMENTS");
    expect(js).toContain("badgesEarned");
    expect(js).toContain("renderAchievements");
    expect(js).toContain("achievementDamageBonus");
    expect(js).toContain("renderGacha");
    expect(js).toContain("gachaPull");
    expect(js).toContain("gachaPanel");
    expect(js).toContain("gacha-card");
    expect(js).toContain("renderGachaHistory");
    expect(js).toContain("gachaHistory");
    expect(js).toContain("btn-gacha-history");
    expect(ui("index.html")).toContain("gacha-history");
  });

  it("PWA assets exist and service worker caches core + runtime assets", () => {
    const manifest = JSON.parse(ui("manifest.webmanifest")) as { display: string; start_url: string; icons: unknown[] };
    expect(manifest.display).toBe("standalone");
    expect(manifest.start_url).toBe("./index.html");
    expect(manifest.icons.length).toBeGreaterThan(0);
    const sw = ui("sw.js");
    expect(sw).toContain("addEventListener(\"install\"");
    expect(sw).toContain("addEventListener(\"fetch\"");
    expect(sw).toContain("cache.addAll");
    expect(ui("icon.svg")).toContain("<svg");
  });

  it("tsconfig.ui.json compiles library + game sources for the browser", () => {
    const cfg = JSON.parse(fs.readFileSync(new URL("../../tsconfig.ui.json", import.meta.url), "utf8"));
    expect(cfg.compilerOptions.module).toBe("ES2022");
    expect(cfg.compilerOptions.outDir).toBe("game/ui/dist");
    expect(cfg.include).toContain("game/src/**/*.ts");
  });
});
