import { OmniCardGame } from "./dist/game/src/engine.js";
import { FACTIONS, findFaction } from "./dist/game/src/factions.js";
import { ALL_CARDS, findCardDefAny } from "./dist/game/src/deck.js";
import type { Difficulty } from "./dist/game/src/config.js";
import { suggestBestPlay, spiritGuide, autoPlayTurn, explainCard, exportSpiritMemory, loadSpiritMemory, spiritMemoryStats, spiritRecommendLoadout, resetSpiritMemory } from "./dist/game/src/omni-spirit.js";
import { TALENTS } from "./dist/game/src/talents.js";
import { RELICS } from "./dist/game/src/relics.js";
import { HERO_CLASSES } from "./dist/game/src/classes.js";
import { ACHIEVEMENTS } from "./dist/game/src/achievements.js";

const $ = (id) => document.getElementById(id);
const els = {
  chips: $("status-chips"),
  banner: $("banner"),
  board: $("board-info"),
  hand: $("hand"),
  handCount: $("hand-count"),
  hints: $("hints"),
  quests: $("quests"),
  log: $("log"),
  gachaPanel: $("gacha-panel"),
  gachaHistory: $("gacha-history"),
  shop: $("shop"),
  collection: $("collection"),
  heroPanel: $("hero-panel"),
  expeditionPanel: $("expedition-panel"),
  memoryPanel: $("memory-panel"),
  achievementPanel: $("achievement-panel"),
  cardDialog: $("card-dialog"),
  cardDialogTitle: $("card-dialog-title"),
  cardDetail: $("card-detail"),
  dialog: $("faction-dialog"),
  factionGrid: $("faction-grid")
};

let game = null;
let hintedCard = null;
let difficulty: Difficulty = "normal";
let prevHp = null;
let prevEnemyHp = null;
let lastPlayedCard = null;

function showCardDetail(cardId) {
  const def = findCardDefAny(cardId);
  els.cardDialogTitle.textContent = def !== undefined ? `${def.name}（${def.cardId}）` : cardId;
  els.cardDetail.textContent = explainCard(cardId);
  els.cardDialog.showModal();
}

function pathOf(cardId) {
  const def = findCardDefAny(cardId);
  if (def === undefined) return [1];
  const second = def.choices.find((c) => c.parentSequence === 1);
  return second !== undefined ? [1, second.sequence] : [1];
}

function newGame(factionColor) {
  game = new OmniCardGame({ handSize: 4, deckSize: 12, deckSeed: Date.now() % 100000, startingMana: 3, currency: 500, difficulty });
  game.chooseFaction(factionColor);
  game.completeQuest("NEWBIE-001");
  game.startTurn();
  render();
}

function render() {
  if (game === null) return;
  const s = game.snapshot();
  els.chips.innerHTML = "";
  const chips = [
    `回合 ${s.turn}`,
    `階段 ${s.phase}`,
    `HP ${s.hp}`,
    `敵 HP ${s.enemyHp}`,
    `護甲 ${s.armor}`,
    `法力 ${s.mana}`,
    `貨幣 ${s.currency}`,
    `場地 ${s.fieldColor}`
  ];
  for (const c of chips) {
    const li = document.createElement("li");
    li.textContent = c;
    els.chips.appendChild(li);
  }
  els.banner.hidden = s.status === "in_progress";
  els.banner.className = "banner " + s.status;
  els.banner.textContent = s.status === "won" ? "勝利！" : s.status === "lost" ? "落敗…" : "";
  els.board.innerHTML = "";
  for (const stat of [`敵方封鎖 ${s.enemyEmbargoed}`, `失衡 ${s.imbalance.toFixed(2)}`, `牌庫 ${s.deckCount}`, `棄牌 ${s.discardCount}`]) {
    const div = document.createElement("div");
    div.className = "stat";
    div.textContent = stat;
    els.board.appendChild(div);
  }
  if (prevEnemyHp !== null && s.enemyHp < prevEnemyHp) {
    spawnFloater(`-${(prevEnemyHp - s.enemyHp)}`, "damage");
  }
  if (prevHp !== null && s.hp > prevHp) {
    spawnFloater(`+${s.hp - prevHp}`, "heal");
  }
  prevHp = s.hp;
  prevEnemyHp = s.enemyHp;
  els.hand.innerHTML = "";
  els.handCount.textContent = `(${s.hand.length})`;
  for (const cardId of s.hand) {
    const def = findCardDefAny(cardId);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "card" + (def !== undefined && def.cost > s.mana ? " unaffordable" : "") + (hintedCard === cardId ? " hint" : "") + (lastPlayedCard === cardId ? " played" : "");
    const name = document.createElement("span");
    name.className = "name";
    name.textContent = def?.name ?? cardId;
    const meta = document.createElement("span");
    meta.className = "meta";
    meta.textContent = `${def?.color ?? "無"}・${def?.rarity ?? "普通"}・${def?.category ?? ""}`;
    const cost = document.createElement("span");
    cost.className = "cost";
    cost.textContent = `法力 ${def?.cost ?? "?"}`;
    btn.append(name, meta, cost);
    btn.addEventListener("click", () => {
      try {
        game.playCard(cardId, pathOf(cardId));
        lastPlayedCard = cardId;
      } catch {
        /* 無法出牌時忽略 */
      }
      hintedCard = null;
      render();
    });
    const wrap = document.createElement("div");
    wrap.className = "card-wrap";
    const info = document.createElement("button");
    info.type = "button";
    info.className = "card-info";
    info.textContent = "詳";
    info.setAttribute("aria-label", `檢視 ${def?.name ?? cardId} 詳情`);
    info.addEventListener("click", () => showCardDetail(cardId));
    wrap.append(btn, info);
    els.hand.appendChild(wrap);
  }
  els.quests.innerHTML = "";
  for (const q of game.availableQuests()) {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = `${q.name}（${q.id}）`;
    btn.addEventListener("click", () => {
      try {
        game.completeQuest(q.id);
      } catch {
        /* 已完成時忽略 */
      }
      render();
    });
    li.appendChild(btn);
    if (q.condition !== undefined) {
      const prog = game.questProgress(q.id);
      if (prog !== null) {
        const bar = document.createElement("progress");
        bar.max = prog.target;
        bar.value = prog.current;
        bar.textContent = `${prog.current}/${prog.target}`;
        li.appendChild(bar);
      }
    }
    els.quests.appendChild(li);
  }
  els.hints.innerHTML = "";
  for (const h of spiritGuide(game)) {
    const li = document.createElement("li");
    li.textContent = h;
    els.hints.appendChild(li);
  }
  els.log.innerHTML = "";
  for (const line of s.log.slice(-30)) {
    const li = document.createElement("li");
    li.textContent = line;
    els.log.appendChild(li);
  }
  els.log.scrollTop = els.log.scrollHeight;
}

function spawnFloater(text, kind) {
  const el = document.createElement("span");
  el.className = "floater " + kind;
  el.textContent = text;
  els.board.appendChild(el);
  el.addEventListener("animationend", () => el.remove());
}

function renderGacha(pulled, before, spent) {
  els.gachaPanel.hidden = false;
  els.gachaPanel.innerHTML = "";
  const s = game.snapshot();
  const seen = new Set();
  const newly = pulled.filter((id) => {
    if (before.has(id) || seen.has(id)) return false;
    seen.add(id);
    return true;
  });
  const head = document.createElement("p");
  head.textContent = `抽卡 ${pulled.length} 張・花費 ${spent} 萬能幣・現有 ${s.currency}・新卡 ${newly.length}`;
  els.gachaPanel.appendChild(head);
  const counts = new Map();
  for (const id of pulled) {
    const rarity = findCardDefAny(id)?.rarity ?? "普通";
    counts.set(rarity, (counts.get(rarity) ?? 0) + 1);
  }
  const summary = document.createElement("p");
  summary.className = "gacha-summary";
  summary.textContent = [...counts.entries()].map(([rarity, n]) => `${rarity}×${n}`).join("・");
  els.gachaPanel.appendChild(summary);
  const list = document.createElement("ul");
  list.className = "gacha-grid";
  const marked = new Set();
  for (const id of pulled) {
    const def = findCardDefAny(id);
    const rarity = def?.rarity ?? "普通";
    const isNew = !before.has(id) && !marked.has(id);
    marked.add(id);
    const li = document.createElement("li");
    li.className = "gacha-card" + (isNew ? " new" : "");
    li.dataset.rarity = rarity;
    li.textContent = `${isNew ? "NEW " : ""}${def?.name ?? id}（${id}）・${rarity}`;
    list.appendChild(li);
  }
  els.gachaPanel.appendChild(list);
}

function renderGachaHistory() {
  els.gachaHistory.hidden = false;
  els.gachaHistory.innerHTML = "";
  const history = game.snapshot().gachaHistory;
  const head = document.createElement("p");
  head.textContent = `抽卡紀錄（最近 ${history.length} 次）`;
  els.gachaHistory.appendChild(head);
  const list = document.createElement("ul");
  list.className = "gacha-history-list";
  for (const entry of history) {
    const li = document.createElement("li");
    const names = entry.pulled.map((id) => findCardDefAny(id)?.name ?? id).join("、");
    li.textContent = `第 ${entry.turn} 回合・抽 ${entry.pulled.length} 張・新卡 ${entry.newCount}・花費 ${entry.spent}：${names}`;
    list.appendChild(li);
  }
  els.gachaHistory.appendChild(list);
}

function renderShop() {
  els.shop.hidden = false;
  els.shop.innerHTML = "";
  for (const cardId of game.shopCards) {
    const def = findCardDefAny(cardId);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = `${def?.name ?? cardId}（${cardId}）`;
    btn.addEventListener("click", () => {
      try {
        game.buyCard(cardId);
      } catch {
        /* 金幣不足時忽略 */
      }
      render();
    });
    els.shop.appendChild(btn);
  }
}

function renderCollection() {
  els.collection.hidden = false;
  els.collection.innerHTML = "";
  const owned = new Set(game.snapshot().collection);
  const head = document.createElement("p");
  head.textContent = `收藏 ${owned.size}/${ALL_CARDS.length} ・ 碎片 ${game.snapshot().shards}`;
  els.collection.appendChild(head);
  for (const def of ALL_CARDS) {
    const btn = document.createElement("button");
    btn.type = "button";
    const isOwned = owned.has(def.cardId);
    const rank = isOwned ? game.proficiencyRank(def.cardId) : "未擁有";
    btn.textContent = `${def.name}（${def.cardId}）${def.rarity ?? "普通"}・${rank}`;
    if (!isOwned) {
      btn.addEventListener("click", () => {
        try {
          game.synthesizeCard(def.cardId);
        } catch {
          /* 碎片不足時忽略 */
        }
        render();
      });
    } else {
      btn.disabled = true;
    }
    els.collection.appendChild(btn);
  }
}

function renderHero() {
  els.heroPanel.hidden = false;
  els.heroPanel.innerHTML = "";
  const s = game.snapshot();
  const p = game.heroProgress;
  const head = document.createElement("p");
  head.textContent = `英雄 Lv.${p.level}（EXP ${p.exp}/${p.next ?? "MAX"}）・職業 ${s.heroClass ?? "未選"}・陣營 ${s.faction ?? "未選"}・陣營勝場 ${s.factionWins}・徽章 ${s.badges.length}`;
  els.heroPanel.appendChild(head);
  const mkBtn = (label, fn) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.addEventListener("click", () => {
      try {
        fn();
      } catch {
        /* 花費不足時忽略 */
      }
      render();
    });
    els.heroPanel.appendChild(b);
  };
  for (const t of TALENTS) {
    mkBtn(`天賦 ${t.name}（現級 ${game.talentRanks.get(t.id) ?? 0}）`, () => game.buyTalent(t.id));
  }
  for (const r of RELICS) {
    mkBtn(`聖物 ${r.name}（裝備/升級）`, () => {
      game.equipRelic(r.id);
      game.upgradeRelic(r.slot);
    });
  }
  for (const c of HERO_CLASSES) {
    mkBtn(`職業 ${c.name}`, () => game.chooseClass(c.id));
  }
}

function renderExpedition() {
  els.expeditionPanel.hidden = false;
  els.expeditionPanel.innerHTML = "";
  const active = game.expedition;
  const head = document.createElement("p");
  head.textContent = active !== null ? `進行中：${active.id}（剩 ${active.turnsLeft} 回合，卡牌 ${active.cardId}）` : "尚無進行中出征";
  els.expeditionPanel.appendChild(head);
  const owned = game.collectionCards;
  for (const def of game.availableExpeditions()) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = `${def.id} ${def.name}（${def.turns} 回合・門檻 ${def.requiredRank}）`;
    btn.disabled = active !== null || owned.length === 0;
    btn.addEventListener("click", () => {
      const cardId = owned.find((id) => game.proficiencyOf(id).level >= def.requiredRank) ?? owned[0];
      if (cardId !== undefined) {
        try {
          game.startExpedition(def.id, cardId);
        } catch {
          /* 門檻不足時忽略 */
        }
      }
      render();
    });
    els.expeditionPanel.appendChild(btn);
  }
}

for (const btn of document.querySelectorAll<HTMLButtonElement>("#difficulty-group button")) {
  btn.addEventListener("click", () => {
    difficulty = btn.dataset.difficulty as Difficulty;
    for (const b of document.querySelectorAll<HTMLButtonElement>("#difficulty-group button")) {
      b.classList.toggle("primary", b === btn);
      b.setAttribute("aria-checked", String(b === btn));
    }
  });
}

function renderMemory() {
  els.memoryPanel.hidden = false;
  els.memoryPanel.innerHTML = "";
  const stats = spiritMemoryStats();
  const rec = spiritRecommendLoadout();
  const head = document.createElement("p");
  head.textContent = `覺醒等級 ${stats.awakeningLevelName}（Lv.${stats.awakeningLevel}） ・ 樣本 ${stats.sampleCount} ・ 勝率 ${(stats.winRate * 100).toFixed(0)}% ・ 推薦 ${rec !== null ? `${rec.factionId} + ${rec.classId ?? "?"}（勝率 ${(rec.winRate * 100).toFixed(0)}%，平均 ${rec.avgScore.toFixed(1)} 回合）` : "樣本不足"}`;
  els.memoryPanel.appendChild(head);
  const exportBtn = document.createElement("button");
  exportBtn.type = "button";
  exportBtn.textContent = "匯出記憶";
  exportBtn.addEventListener("click", () => {
    localStorage.setItem("omnicard-spirit-memory", exportSpiritMemory());
    render();
  });
  const importBtn = document.createElement("button");
  importBtn.type = "button";
  importBtn.textContent = "匯入記憶";
  importBtn.addEventListener("click", () => {
    const raw = localStorage.getItem("omnicard-spirit-memory");
    if (raw !== null) {
      loadSpiritMemory(raw);
    }
    render();
  });
  const resetBtn = document.createElement("button");
  resetBtn.type = "button";
  resetBtn.textContent = "重置記憶";
  resetBtn.addEventListener("click", () => {
    resetSpiritMemory();
    render();
  });
  els.memoryPanel.append(exportBtn, importBtn, resetBtn);
}

function renderAchievements() {
  els.achievementPanel.hidden = false;
  els.achievementPanel.innerHTML = "";
  const earned = new Set(game.badgesEarned);
  const head = document.createElement("p");
  head.textContent = `成就 ${earned.size}/${ACHIEVEMENTS.length} ・ 每枚徽章本局傷害 +${game.gameConfig.achievementDamageBonus}`;
  els.achievementPanel.appendChild(head);
  const list = document.createElement("ul");
  for (const a of ACHIEVEMENTS) {
    const li = document.createElement("li");
    li.className = "achievement" + (earned.has(a.id) ? " earned" : "");
    li.textContent = `${earned.has(a.id) ? "★" : "☆"} ${a.name}（${a.id}）— ${a.description}`;
    list.appendChild(li);
  }
  els.achievementPanel.appendChild(list);
}

for (const f of FACTIONS) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.style.setProperty("--faction-color", f.color);
  btn.textContent = `${f.color}・${f.name}`;
  btn.addEventListener("click", () => {
    els.dialog.close();
    newGame(f.color);
  });
  els.factionGrid.appendChild(btn);
}

$("btn-turn").addEventListener("click", () => { if (game?.status === "in_progress") { try { game.startTurn(); } catch { /* 已在回合中 */ } } render(); });
$("btn-end").addEventListener("click", () => { if (game?.status === "in_progress") { game.endTurn(); if (game.status === "in_progress") { try { game.startTurn(); } catch { /* ignore */ } } } render(); });
$("btn-attack").addEventListener("click", () => { if (game?.status === "in_progress") { try { game.attackEnemy(game.snapshot().enemyHp); } catch { /* ignore */ } } render(); });
$("btn-hint").addEventListener("click", () => {
  const sug = game != null ? suggestBestPlay(game) : null;
  hintedCard = sug?.cardId ?? null;
  render();
});
$("btn-guide").addEventListener("click", () => render());
$("btn-auto").addEventListener("click", () => { if (game?.status === "in_progress") { autoPlayTurn(game); } render(); });
$("btn-gacha").addEventListener("click", () => {
  if (game === null) return;
  const before = new Set(game.snapshot().collection);
  const beforeCurrency = game.snapshot().currency;
  let pulled = null;
  try {
    pulled = game.gachaPull(1);
  } catch {
    /* 金幣不足 */
  }
  render();
  if (pulled !== null) {
    renderGacha(pulled, before, beforeCurrency - game.snapshot().currency);
  }
});
$("btn-gacha-history").addEventListener("click", () => { if (game != null) renderGachaHistory(); });
$("btn-shop").addEventListener("click", () => { if (game != null) renderShop(); });
$("btn-collection").addEventListener("click", () => { if (game != null) renderCollection(); });
$("btn-hero").addEventListener("click", () => { if (game != null) renderHero(); });
$("btn-expedition").addEventListener("click", () => { if (game != null) renderExpedition(); });
$("btn-memory").addEventListener("click", () => { if (game != null) renderMemory(); });
$("btn-achievements").addEventListener("click", () => { if (game != null) renderAchievements(); });
$("btn-save").addEventListener("click", () => {
  if (game === null) return;
  const data = { game: game.toJSON(), spirit: exportSpiritMemory(), savedAt: Date.now() };
  localStorage.setItem("omnicard-save", JSON.stringify(data));
  render();
});
$("btn-daily").addEventListener("click", () => {
  if (game != null && game.status === "in_progress") {
    try {
      game.dailyQuests(new Date().getDate());
    } catch {
      /* 重複領取忽略 */
    }
  }
  render();
});
$("btn-load").addEventListener("click", () => {
  const raw = localStorage.getItem("omnicard-save");
  if (raw === null || game === null) return;
  try {
    const data = JSON.parse(raw) as { game: Record<string, unknown>; spirit: string };
    game = OmniCardGame.fromJSON(data.game);
    loadSpiritMemory(data.spirit);
    hintedCard = null;
    render();
  } catch {
    /* 壞檔忽略 */
  }
});

if (els.dialog.showModal) {
  els.dialog.showModal();
}

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(() => {
    /*離線不可用時忽略*/
  });
}
