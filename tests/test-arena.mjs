// OmniCard 競技場 v2.2.0（68 卡＋收藏冊）行為回歸測試，規則 v2.2.0。
// 用法：node tests/test-arena.mjs（零依賴 DOM stub，CI 的 pnpm test 會跑）；
// 若已安裝 linkedom（npm install --no-save linkedom）則改用真 DOM，額外驗證 DOM 結構。
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';
let parseHTML = null;
try { ({ parseHTML } = await import('linkedom')); } catch { /* 無 linkedom：用下方零依賴 DOM stub */ }
const hasDom = !!parseHTML;

const here = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(here, '../arena/omnicard-arena-v2.2.0.html'), 'utf8');
const indexHtml = readFileSync(join(here, '../arena/index.html'), 'utf8');
// 取最大的 script 區塊（主程式）；頁尾另有 serviceWorker 註冊小 script，貪婪匹配會把兩段黏在一起執行而爆 navigator 未定義
const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).sort((a, b) => b.length - a.length)[0];

let failures = 0;
function assert(cond, msg) {
  if (cond) console.log('  ok -', msg);
  else { failures++; console.error('  FAIL -', msg); }
}
// 可重現亂數
function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// 共用 localStorage stub（模擬重開頁面仍保留）
const store = new Map();
const localStorageStub = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};

// 零依賴 DOM stub：只實作 arena 腳本實際用到的介面（getElementById/createElement/
// querySelectorAll/classList/addEventListener/appendChild/innerHTML/textContent/value/style/dataset）。
// innerHTML 不解析子元素，故 DOM 結構斷言僅在 linkedom 模式執行，stub 模式改驗資料層。
function makeStubDocument() {
  function makeEl(tag) {
    const classes = new Set();
    const listeners = {};
    const el = {
      tagName: String(tag || 'div').toUpperCase(), children: [], dataset: {}, style: {},
      value: '', textContent: '', className: '', disabled: false, title: '', files: [],
      scrollTop: 0, scrollHeight: 0, _innerHTML: '', _firstChild: null, _qs: null,
      classList: {
        add: (...cs) => cs.forEach((c) => classes.add(c)),
        remove: (...cs) => cs.forEach((c) => classes.delete(c)),
        toggle: (c, force) => { if (force === undefined ? !classes.has(c) : force) classes.add(c); else classes.delete(c); },
        contains: (c) => classes.has(c),
      },
      setAttribute() {}, getAttribute() { return null; },
      addEventListener(type, fn) { (listeners[type] ||= []).push(fn); },
      click() { (listeners.click || []).forEach((fn) => fn({ target: el, preventDefault() {} })); },
      focus() {}, showModal() {}, close() {},
      appendChild(child) { el.children.push(child); return child; },
      querySelector() { return el._qs ||= makeEl('div'); },
      querySelectorAll() { return []; },
    };
    Object.defineProperty(el, 'innerHTML', {
      get: () => el._innerHTML,
      set: (v) => { el._innerHTML = String(v); if (!v) el.children = []; },
    });
    Object.defineProperty(el, 'firstChild', { get: () => el._firstChild ||= makeEl('div') });
    return el;
  }
  const byIdMap = new Map();
  return {
    body: makeEl('body'),
    getElementById(id) { if (!byIdMap.has(id)) byIdMap.set(id, makeEl('div')); return byIdMap.get(id); },
    createElement: (tag) => makeEl(tag),
    querySelectorAll: () => [],
  };
}

function loadArena(seed) {
  let window;
  if (hasDom) {
    ({ window } = parseHTML(html));
  } else {
    window = { document: makeStubDocument() };
  }
  window.localStorage = localStorageStub;
  window.scrollTo = () => {};
  window.confirm = () => false;
  const sandbox = {
    window, document: window.document, localStorage: localStorageStub,
    console, setTimeout, clearTimeout, __rand: mulberry32(seed),
  };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext('Math.random = __rand;', sandbox);
  vm.runInContext(script, sandbox, { filename: 'omnicard-arena-v2.2.0.html<script>' });
  return sandbox;
}

console.log('[1] 載入與卡池盤點');
const ctx = loadArena(20261212);
assert(ctx.CARDS.length === 68, `卡池 68 張（實際 ${ctx.CARDS.length}）= codex 53 + 試玩限定 15`);
const legacy = ctx.CARDS.filter((c) => c.legacy);
assert(legacy.length === 31, `legacy 入池 31 張（實際 ${legacy.length}）`);
const byType = {};
legacy.forEach((c) => { byType[c.type] = (byType[c.type] || 0) + 1; });
assert(byType['單位'] === 1 && byType['事件'] === 10 && byType['問題狀況'] === 10 && byType['問題解決'] === 10,
  `legacy 組成 單位1/事件10/問題10/解決10（實際 ${JSON.stringify(byType)}）`);
assert(ctx.byId('OMNI-CORE-01').rules.includes('奉獻換取神器'), '母牌 OMNI-CORE-01 用字「奉獻換取神器」未改');
assert(ctx.buildDeck().length === 30 && ctx.buildDeck().includes('OMNICARD-001') && ['DC01-061','DC01-062','DC01-063','DC01-064','DC01-065'].every((id)=>ctx.buildDeck().includes(id)), '主牌庫 30 張且含新卡 DC01-061～065');
assert(ctx.EVENT_IDS.length === 10, '共用事件牌庫 10 張事件卡');
assert(ctx.G.me.hp === 30 && ctx.G.me.hand.length === 5, '規則 v2.2.0：主堡 30、起手 5');
assert(indexHtml === html, 'Pages 入口 arena/index.html 與 omnicard-arena-v2.2.0.html 內容一致（防版本漂移）');
// 卡面文字框排版：關鍵字 chips 首行、一段一效果、數字高亮、風味文分隔（只呈現，不改文字）
const masterFace = ctx.cardHTML(ctx.byId('OMNI-CORE-01'));
assert(masterFace.includes('class="kw-row"') && masterFace.includes('<span class="kw">帷幕</span>')
  && (masterFace.match(/class="rule-p"/g) || []).length === 3
  && masterFace.includes('<b class="num">+1</b>') && masterFace.includes('<b class="num">-X</b>')
  && masterFace.includes('風味文字（非規則）'), '母牌文字框：kw chips 首行＋三段效果＋數字高亮＋風味文標示');
assert(masterFace.replace(/<[^>]+>/g, '').includes('[-X] 奉獻換取神器'), '文字框排版後規則原文不變（奉獻）');
assert(!ctx.cardHTML(ctx.byId('DC01-006')).includes('kw-row'), '無關鍵字卡不留空 chips 列');
assert(ctx.rulesHTML('進場時友方生命 +1。（競技場簡化：主堡回復 2）').includes('rule-p rule-note'),
  '競技場簡化段落以註解段呈現');
console.log(`  （DOM 模式：${hasDom ? 'linkedom 真 DOM' : '零依賴 stub'}）`);

console.log('[2] 平衡掃描（power=atk+hp+關鍵字權重，estCost=ceil(power/2)）');
const W = { '速攻': 1.0, '先攻': 0.8, '帷幕': 1.2, '貫穿': 0.7, '滯空': 0.5, '嘲諷': 0.6 };
let maxDev = 0;
for (const c of ctx.CARDS.filter((x) => x.atk != null)) {
  const power = c.atk + c.hp + (c.kw || []).reduce((s, k) => s + (W[k] || 0), 0);
  const dev = Math.ceil(power / 2) - c.cost;
  maxDev = Math.max(maxDev, Math.abs(dev));
  console.log(`  ${c.cardId.padEnd(24)} ${c.name} 費${c.cost} ${c.atk}/${c.hp} power=${power.toFixed(1)} est=${Math.ceil(power / 2)} 偏差=${dev >= 0 ? '+' : ''}${dev}`);
}
assert(maxDev < 2, `單位偏差皆 <2，無異常（最大 |偏差|=${maxDev}）`);

console.log('[3] 新手引導：首開自動彈、關閉後不再自動彈、可重看');
const overlay = ctx.document.getElementById('guideOverlay');
assert(overlay.classList.contains('show'), '首開引導 overlay 自動顯示');
ctx.document.getElementById('guideCloseBtn').click();
assert(!overlay.classList.contains('show') && ctx.SAVE.guideSeen === true, '點「開始對戰」關閉且 guideSeen 旗標寫入');
assert(store.has('omnicard-save-v1'), 'localStorage key omnicard-save-v1 已寫入');
ctx.document.getElementById('guideBtn').click();
assert(overlay.classList.contains('show'), '「新手引導」按鈕可重看');
ctx.hideGuide();

console.log('[4] AI 自動對戰 10 局（玩家方自動出牌/攻擊/奧義/忠誠度，電腦方 aiTurn）');
function playerTurn(c) {
  let guard = 0;
  while (guard++ < 20 && !c.G.over) {
    let played = false;
    for (let i = 0; i < c.G.me.hand.length; i++) {
      const def = c.byId(c.G.me.hand[i]);
      if (def.type === '事件' || def.type === '問題狀況') continue;
      if (c.effCost(c.G.me, def, i) <= c.G.me.cpu && c.playCard('me', i)) { played = true; break; }
    }
    if (!played) break;
  }
  if (c.G.over) return;
  c.playSecretArt('me');
  const jk = c.jkUnit('me');
  if (jk && !jk.jkUsed) c.useLoyalty('me', jk, jk.curHp >= 10 ? 'ult' : 'plus');
  for (const u of [...c.G.me.field]) {
    if (c.G.over) break;
    if (u.tapped || u.sick || !(u.def.atk > 0)) continue;
    const taunt = c.G.ai.field.find((x) => (x.def.kw || []).includes('嘲諷'));
    c.tryAttack(u.uid, taunt ? taunt.uid : 'hero');
  }
}
let wins = 0, losses = 0;
for (let g = 1; g <= 10; g++) {
  ctx.newGame();
  let rounds = 0;
  while (!ctx.G.over && rounds++ < 80) {
    playerTurn(ctx);
    if (ctx.G.over) break;
    ctx.expireTurnEffects('me'); ctx.enforceHandLimit('me'); ctx.expireEmbargo('me'); ctx.G.phase='ai';
    ctx.aiTurn();
  }
  assert(ctx.G.over, `第 ${g} 局在 ${rounds} 回合內結束（me ${ctx.G.me.hp} / ai ${ctx.G.ai.hp}）`);
  if (ctx.G.ai.hp <= 0 || (ctx.G.me.hp > 0 && ctx.G.ai.deck.length === 0)) wins++; else losses++;
  console.log(`  第 ${g} 局：回合 ${ctx.G.turn}，主堡 me=${ctx.G.me.hp} ai=${ctx.G.ai.hp}，事件已翻 ${ctx.G.eventUsed.length} 張`);
}
console.log(`  10 局結果（自動玩家視角粗分）：勝 ${wins} / 敗 ${losses}`);

console.log('[5] 進度保存與重開續玩');
assert(ctx.SAVE.games >= 10, `完成對局數已保存（games=${ctx.SAVE.games}）`);
assert(ctx.SAVE.wins + ctx.SAVE.losses === ctx.SAVE.games, `勝+敗=完成對局（${ctx.SAVE.wins}+${ctx.SAVE.losses}=${ctx.SAVE.games}）`);
assert(ctx.SAVE.seen.length > 0 && ctx.SAVE.owned.length === 0, `收藏已保存（見過 ${ctx.SAVE.seen.length} / 擁有 ${ctx.SAVE.owned.length}；試玩抽牌不算擁有）`);
const saved = JSON.parse(store.get('omnicard-save-v1'));
assert(saved.games === ctx.SAVE.games && saved.guideSeen === true, 'localStorage 內容與 SAVE 一致');
const ctx2 = loadArena(42); // 模擬重開頁面（同一 localStorage）
assert(!ctx2.document.getElementById('guideOverlay').classList.contains('show'), '重開後引導不再自動彈');
assert(ctx2.SAVE.games === ctx.SAVE.games, `重開續玩載入進度（games=${ctx2.SAVE.games}）`);
assert(ctx2.document.getElementById('saveStats').textContent.includes('勝場'), '重開後畫面顯示保存進度');

console.log('[6] PR #26 審查回歸（CodeRabbit/Codex）');
{
  const c = loadArena(777);
  c.newGame();
  const mk = (id, owner) => { const u = c.fieldUnit(c.byId(id), owner); c.G[owner].field.push(u); return u; };
  // 熵增：暫時 -1、單位限定、回合結束還原；JunAiKey 忠誠不動
  const unit = mk('DC01-001', 'me'); const jk = mk('OMNI-CORE-01', 'me');
  const hp0 = unit.curHp, loy0 = jk.curHp;
  c.resolveEvent('me', 'EVENT-ENTROPY-SURGE');
  assert(unit.curHp === hp0 - 1 && jk.curHp === loy0, '熵增浪潮：單位防禦 -1、JunAiKey 忠誠不變');
  c.expireTurnEffects('me');
  assert(unit.curHp === hp0, '熵增浪潮：回合結束還原生命');
  // 訊號干擾：已在場可攻、新進場速攻失效、下回合解除
  unit.sick = false;
  c.resolveEvent('me', 'EVENT-SIGNAL-JAM');
  assert(unit.sick === false, '訊號干擾：已在場單位不被召喚失調');
  const dash = c.fieldUnit(c.byId('HERALD-HERMES-DUAL'), 'me');
  assert(dash.sick === true, '訊號干擾：新進場速攻單位召喚失調');
  c.startTurn('ai', true);
  assert(c.G.noDash === false, '訊號干擾：下回合開始解除');
  // 解決卡配對
  c.G.me.problem = 'PROBLEM-ENTROPY-SURGE';
  c.G.me.hand = ['SOLUTION-MEMORY-LEAK']; c.G.me.cpu = 9;
  c.playCard('me', 0);
  assert(c.G.me.problem === 'PROBLEM-ENTROPY-SURGE', '不配對解決卡不解題');
  c.G.me.hand = ['SOLUTION-ENTROPY-SURGE'];
  c.playCard('me', 0);
  assert(c.G.me.problem === null, '配對解決卡解題');
  // 環境全場唯一 + 不轉忠誠
  c.G.me.env = null; c.G.ai.env = 'DC01-051'; c.adjustEnvHp(1);
  const loy1 = jk.curHp, uhp1 = unit.curHp;
  c.G.me.hand = ['DC01-051']; c.G.me.cpu = 9; c.playCard('me', 0);
  assert(c.G.ai.env === null && c.G.me.env === 'DC01-051', '環境全場同時最多 1 張（取代對手環境）');
  assert(unit.curHp === uhp1 && jk.curHp === loy1, '環境取代後單位只 +1、忠誠不變');
  // 萬能終結不消滅對手 JunAiKey
  const ajk = mk('OMNI-CORE-01', 'ai'); const aunit = mk('DC01-001', 'ai');
  jk.curHp = 12; jk.jkUsed = false;
  c.useLoyalty('me', jk, 'ult');
  assert(c.G.ai.field.includes(ajk) && !c.G.ai.field.includes(aunit), '萬能終結消滅單位但保留對手 JunAiKey');
  // ART-3 暫時攻擊
  c.G.me.secret = c.SECRET_ARTS.find((a) => a.id === 'ART-3');
  c.G.me.secretUsed = false; c.G.me.hp = 10; c.G.me.cpu = 9;
  mk('DC01-004', 'me');
  const atk0 = c.effAtk(unit);
  assert(c.playSecretArt('me') && c.effAtk(unit) === atk0 + 2, '美詠：本回合攻擊 +2');
  c.expireTurnEffects('me');
  assert(c.effAtk(unit) === atk0, '美詠：回合結束攻擊加成移除');
  // 陷阱凍結不可立即再攻
  c.G.ai.traps = ['DC01-041']; unit.tapped = false; unit.sick = false; unit.frozen = false;
  c.tryAttack(unit.uid, 'hero');
  assert(unit.frozen && unit.tapped, '零度封閉網：攻擊取消且不可立即再攻');
  // 雷霆裁決自選主堡目標
  const aiHp0 = c.G.ai.hp;
  c.G.me.hand = ['DC01-013']; c.G.me.cpu = 9;
  c.playCard('me', 0, 'hero');
  assert(c.G.ai.hp === aiHp0 - 3, '雷霆裁決：可自選主堡為目標');
  // 結束回合鎖定玩家行動
  c.G.phase = 'ai';
  c.G.me.hand = ['DC01-013']; c.G.me.cpu = 9;
  assert(c.playCard('me', 0, 'hero') === false, '非玩家回合不可出牌');
  c.G.phase = 'me';
  // 手牌上限 7
  c.G.me.hand = Array(9).fill('DC01-013');
  c.enforceHandLimit('me');
  assert(c.G.me.hand.length === 7, '回合結束手牌棄至 7 張');
  // 對局結束後電腦停止行動
  c.newGame(); c.G.ai.deck = []; c.G.ai.hand = [];
  c.aiTurn();
  assert(c.G.over === true && c.G.ai.hand.length === 0, '電腦抽空判負後立即停止行動');
  // 損壞存檔備份
  store.set('omnicard-save-v1', '{broken json');
  const c3 = loadArena(99);
  const backupKeys = [...store.keys()].filter((k) => k.startsWith('omnicard-save-v1.corrupt-'));
  assert(backupKeys.length >= 1 && store.get(backupKeys[0]) === '{broken json', '損壞存檔原字串已備份');
  assert(c3.document.getElementById('saveStats').textContent.includes('損壞存檔'), '損壞存檔在介面提示');
}


console.log('[7] M2 驗收：收藏冊／進度條／獎勵框／掉落');
{
  store.clear();
  const c = loadArena(2026);
  assert(c.CODEX_CARDS.length === 53 && c.TRIAL_CARDS.length === 15, '收藏分母 codex 53、試玩限定 15');
  assert(c.document.getElementById('panel-collection'), '收藏冊頁面存在');
  assert(c.document.getElementById('collFill'), '進度條存在');
  if (hasDom) {
    assert(c.document.querySelectorAll('#rewardGrid .reward-box').length === 18, '獎勵框 18 個（DOM）');
    assert(c.document.querySelectorAll('#collGrid > div').length === 53, '收藏冊列出 53 張（DOM）');
  } else {
    assert(c.REWARDS.length === 18, '獎勵定義 18 個（stub 模式驗資料層）');
    assert(c.CODEX_CARDS.length === 53, '收藏冊資料 53 張（stub 模式驗資料層）');
  }
  // 見過不計擁有；試玩限定不進分母/掉落
  const seen0 = c.collSeenCount();
  c.collMarkSeen('DC01-001'); c.collMarkSeen('DC01-061');
  assert(c.collSeenCount() >= seen0 && c.collOwnedCount() === 0 && !c.CODEX_CARDS.some((x)=>x.cardId==='DC01-061'), '見過不計入擁有、試玩限定不計分母');
  assert(c.collGrant('DC01-061', 'drop') === false, '試玩限定不可取得擁有（不進掉落池）');
  // 邊界 9/10
  const codex = c.CODEX_CARDS.map((x) => x.cardId);
  codex.slice(0, 9).forEach((id) => c.collGrant(id, 'drop'));
  assert(c.collOwnedCount() === 9 && !c.rewardUnlocked('frame-dawn'), '9 張未解鎖一階');
  c.collGrant(codex[9], 'drop');
  assert(c.collOwnedCount() === 10 && c.rewardUnlocked('frame-dawn') && c.rewardUnlocked('title-apprentice'), '10 張解鎖一階獎勵');
  // 重複取得只加 copies
  const sc0 = c.collScore(); c.collGrant(codex[0], 'drop');
  assert(c.collOwnedCount() === 10 && c.collScore() === sc0 && c.COLL.owned[codex[0]].copies === 2, '重複取得只加 copies、分數不變');
  // 跨階補發 + 奧義自選
  codex.slice(10, 25).forEach((id) => c.collGrant(id, 'drop'));
  assert(c.collOwnedCount() === 25 && c.rewardUnlocked('secret-art-select'), '25 張解鎖奧義自選');
  c.COLL.secretArtChoice = 'ART-5'; c.persistColl(); c.newGame();
  assert(c.G.me.secret.id === 'ART-5', '奧義自選指定式別進獨立奧義牌庫');
  // 掉落候選：勝 3 選 1、敗保底 1，皆為 codex 未擁有
  const win3 = c.pickDrop(true), lose1 = c.pickDrop(false);
  assert(win3.length === 3 && lose1.length === 1 && win3.every((id) => !c.COLL.owned[id] && !c.TRIAL_CARDS.includes(id)), '掉落候選正確（勝3/敗1、codex 未擁有）');
  // 滿冊與滿分
  codex.slice(25).forEach((id) => c.collGrant(id, 'drop'));
  const baseScore = c.CODEX_CARDS.reduce((s2, x) => s2 + c.RAR_SCORE[x.rarity], 0);
  assert(c.collOwnedCount() === 53 && c.rewardUnlocked('badge-complete') && c.COLL.completedAt, '53 張滿冊獎勵與日期戳');
  assert(baseScore === 261, `codex 加權滿分 261（實際 ${baseScore}）`);
  assert(c.pickDrop(true).length === 1, '滿冊掉落保底不為空（重複卡）');
  // 匯入聯集不倒退
  const before = c.collOwnedCount();
  assert(c.collImportData({ owned: {}, seen: {}, bonusScore: 0, unlockedRewards: [] }) && c.collOwnedCount() === before, '匯入聯集合併不倒退');
  // 持久化
  assert(store.has('omnicard.collection.v1'), '收藏鍵 omnicard.collection.v1 已寫入');
  const c2 = loadArena(7);
  assert(c2.collOwnedCount() === 53, '重開後收藏保留');
  // 新卡效果：靈光奉獻
  const c3 = loadArena(8); c3.newGame();
  const jk = c3.fieldUnit(c3.byId('OMNI-CORE-01'), 'me'); c3.G.me.field.push(jk);
  const loy = jk.curHp; c3.G.me.hand = ['DC01-065']; c3.G.me.cpu = 9;
  assert(c3.playCard('me', 0) && jk.curHp === loy + 2, 'DC01-065 靈光奉獻：JunAiKey 忠誠 +2');
}

console.log('[8] 規則 v2.2.0 明確覆蓋（主堡/起手/抽空/JunAiKey/奧義/陷阱/環境/忠誠異能/AI/封緘索引）');
{
  const c = loadArena(31337);
  const mk = (id, owner) => { const u = c.fieldUnit(c.byId(id), owner); c.G[owner].field.push(u); return u; };

  // 主堡 30、起手 5、先手首回合不抽（牌庫 25）、後手首回合抽 1
  c.newGame();
  assert(c.G.me.hp === 30 && c.G.ai.hp === 30, '雙方主堡皆 30');
  assert(c.G.me.hand.length === 5 && c.G.me.deck.length === 25, '先手起手 5、首回合不抽（牌庫 30-5=25）');
  assert(c.G.ai.hand.length === 5 && c.G.ai.deck.length === 25, '後手起手 5（尚未抽牌）');
  c.G.eventDeck = ['EVENT-SIGNAL-JAM']; c.G.ai.problem = null;
  c.startTurn('ai');
  assert(c.G.ai.deck.length === 24, '後手首回合抽 1（牌庫 25→24）');

  // 抽空即敗（雙方）
  c.newGame(); c.G.me.deck = [];
  c.draw(c.G.me, 1);
  assert(c.G.over === true, '玩家需抽牌但牌庫已空：立即落敗');
  c.newGame(); c.G.ai.deck = [];
  c.draw(c.G.ai, 1);
  assert(c.G.over === true, '電腦需抽牌但牌庫已空：立即落敗（玩家勝）');

  // JunAiKey 不可被指定為攻擊目標（tryAttack 與 combat 雙層）
  c.newGame(); c.G.phase = 'me'; c.G.ai.traps = [];
  const atk = mk('DC01-001', 'me'); atk.sick = false; atk.tapped = false;
  const ajk = mk('OMNI-CORE-01', 'ai'); const ajkLoy = ajk.curHp;
  c.tryAttack(atk.uid, ajk.uid);
  assert(ajk.curHp === ajkLoy && atk.tapped === false && c.G.ai.field.includes(ajk),
    'tryAttack 指定 JunAiKey：無傷害、攻擊者未橫置');
  c.combat(atk, ajk, 'me', 'ai');
  assert(ajk.curHp === ajkLoy && atk.tapped === false, 'combat 直接指定 JunAiKey：同樣拒絕結算');

  // 六式奧義獨立牌組：6 式、每副 1 張、不佔 30 張主牌庫、打出後移出對局不可重打
  assert(c.SECRET_ARTS.length === 6 && c.SECRET_ARTS.every((a, i) => a.id === `ART-${i + 1}`), '六式奧義共 6 式（ART-1～ART-6）');
  assert(!c.buildDeck().some((id) => id.startsWith('ART-')), '奧義不在 30 張主牌庫內');
  c.newGame();
  assert(c.SECRET_ARTS.includes(c.G.me.secret) && c.SECRET_ARTS.includes(c.G.ai.secret), '雙方各持有 1 張獨立奧義');
  assert(c.G.me.deck.length + c.G.me.hand.length === 30 && c.G.ai.deck.length + c.G.ai.hand.length === 30,
    '主牌庫＋手牌＝30，奧義不佔額');
  const jk8 = mk('OMNI-CORE-01', 'me');
  c.G.me.secret = c.SECRET_ARTS.find((a) => a.id === 'ART-5');
  c.G.me.secretUsed = false; c.G.me.hp = 30; c.G.ai.hp = 30; c.G.me.cpu = 9;
  assert(c.secretCondOk('me').ok === false, '奧義共通條件未滿足（雙方主堡皆高）時不可打出');
  c.G.me.hp = 15; c.G.me.hand = ['DC01-013', 'DC01-013', 'DC01-013'];
  assert(c.playSecretArt('me') === true && c.G.me.secretUsed === true, '條件滿足可打出奧義，打出後移出對局');
  assert(c.playSecretArt('me') === false, '奧義每副僅 1 張、不可重打');

  // 陷阱區最多 2 張：第 3 張拒絕且不扣費、不離手
  c.newGame(); c.G.phase = 'me';
  c.G.me.hand = ['DC01-041', 'DC01-041', 'DC01-041']; c.G.me.cpu = 9; c.G.me.traps = [];
  assert(c.playCard('me', 0) === true && c.playCard('me', 0) === true, '陷阱可蓋放至 2 張');
  const cpuBefore = c.G.me.cpu;
  assert(c.playCard('me', 0) === false && c.G.me.traps.length === 2
    && c.G.me.hand.length === 1 && c.G.me.cpu === cpuBefore,
    '第 3 張陷阱被拒（陷阱區上限 2、不扣運算點、牌留手牌）');

  // 環境全場最多 1 張：打出自己的新環境取代舊環境（跨方取代見 [6]）
  c.newGame(); c.G.phase = 'me';
  c.G.me.env = 'DC01-051'; c.G.ai.env = null;
  c.G.me.hand = ['DC01-051']; c.G.me.cpu = 9;
  assert(c.playCard('me', 0) === true && c.G.me.env === 'DC01-051' && c.G.ai.env === null
    && c.G.me.grave.includes('DC01-051'), '環境取代後全場仍僅 1 張、舊環境進棄牌區');

  // 忠誠異能三式（玩家）：[+1] 檢索、[-X] 奉獻（X=2）、[-10] 萬能終結；每回合限 1 次、回合開始重置
  c.newGame(); c.G.phase = 'me';
  const jk = mk('OMNI-CORE-01', 'me'); jk.curHp = 3; jk.jkUsed = false;
  c.G.me.secretRevealed = false;
  const handBefore = c.G.me.hand.length;
  assert(c.useLoyalty('me', jk, 'plus') === true && jk.curHp === 4
    && c.G.me.hand.length === handBefore + 1 && c.G.me.secretRevealed === true,
    '[+1] 檢索：忠誠 +1、抽 1 張、揭示奧義');
  assert(c.useLoyalty('me', jk, 'plus') === false && jk.curHp === 4, '忠誠異能每回合限啟動 1 次');
  c.G.eventDeck = ['EVENT-SIGNAL-JAM']; c.G.me.problem = null; c.G.turn = 2;
  c.startTurn('me', true);
  assert(jk.jkUsed === false, '回合開始重置忠誠異能（jkUsed=false）');
  // [-X] 奉獻：牌庫有神器時檢索神器
  jk.curHp = 5; jk.jkUsed = false;
  c.G.me.deck = ['DC01-013', 'DC01-021']; c.G.me.hand = [];
  assert(c.useLoyalty('me', jk, 'offer') === true && jk.curHp === 3
    && c.G.me.hand.includes('DC01-021') && !c.G.me.deck.includes('DC01-021'),
    '[-X] 奉獻（X=2）：消耗 2 忠誠，從牌庫檢索神器入手牌');
  // [-X] 奉獻：牌庫無神器改抽 1；忠誠不足 2 拒絕；奉獻至 0 離場
  jk.jkUsed = false; c.G.me.deck = ['DC01-013', 'DC01-013']; c.G.me.hand = [];
  assert(c.useLoyalty('me', jk, 'offer') === true && jk.curHp === 1 && c.G.me.hand.length === 1,
    '[-X] 奉獻：牌庫無神器改抽 1 張');
  jk.jkUsed = false;
  assert(c.useLoyalty('me', jk, 'offer') === false && jk.curHp === 1, '忠誠不足 2 不可發動 [-X] 奉獻');
  jk.curHp = 2;
  assert(c.useLoyalty('me', jk, 'offer') === true && !c.G.me.field.includes(jk),
    '[-X] 奉獻使忠誠歸 0：JunAiKey 離場');
  // [-10] 萬能終結：不足 10 拒絕；足夠時消滅對手單位（保留 JunAiKey，見 [6]）、主堡 -5
  c.newGame(); c.G.phase = 'me';
  const jk2 = mk('OMNI-CORE-01', 'me'); jk2.curHp = 9; jk2.jkUsed = false;
  assert(c.useLoyalty('me', jk2, 'ult') === false && jk2.curHp === 9, '忠誠不足 10 不可發動 [-10] 萬能終結');
  jk2.curHp = 12;
  const foeUnit = mk('DC01-001', 'ai'); const aiHpBefore = c.G.ai.hp;
  assert(c.useLoyalty('me', jk2, 'ult') === true && jk2.curHp === 2
    && !c.G.ai.field.includes(foeUnit) && c.G.ai.hp === aiHpBefore - 5,
    '[-10] 萬能終結：消耗 10 忠誠、消滅對手單位、對手主堡 -5');

  // AI 忠誠異能：忠誠 ≥10 用 [-10]、低忠誠用 [+1]（事件固定訊號干擾，避免隨機干擾）
  c.newGame();
  const ajk2 = mk('OMNI-CORE-01', 'ai'); ajk2.curHp = 12; ajk2.jkUsed = false;
  c.G.ai.hand = []; c.G.ai.deck = ['DC01-041', 'DC01-041', 'DC01-041'];
  c.G.ai.cpuMax = 0; c.G.ai.problem = null;
  c.G.eventDeck = ['EVENT-SIGNAL-JAM', 'EVENT-SIGNAL-JAM'];
  const meHpBefore = c.G.me.hp;
  c.aiTurn();
  assert(ajk2.jkUsed === true && ajk2.curHp === 2 && c.G.me.hp === meHpBefore - 5,
    'AI 忠誠 ≥10 時發動 [-10] 萬能終結（玩家主堡 -5）');
  c.newGame();
  const ajk3 = mk('OMNI-CORE-01', 'ai'); ajk3.curHp = 3; ajk3.jkUsed = false;
  c.G.ai.hand = []; c.G.ai.deck = ['DC01-041', 'DC01-041', 'DC01-041', 'DC01-041'];
  c.G.ai.cpuMax = 0; c.G.ai.problem = null;
  c.G.eventDeck = ['EVENT-SIGNAL-JAM', 'EVENT-SIGNAL-JAM'];
  c.aiTurn();
  assert(ajk3.jkUsed === true && ajk3.curHp === 4, 'AI 低忠誠時發動 [+1] 檢索（忠誠 3→4）');

  // v2.2.0 封緘索引化：同名複本只封 1 張；前列卡離手後索引前移
  c.newGame();
  c.G.ai.hand = ['DC01-013', 'DC01-013']; c.G.ai.embargo = null;
  assert(c.sealHighest(c.G.ai, '測試') === true && c.G.ai.embargo.idx === 0, '封緘以手牌索引定位');
  const bolt = c.byId('DC01-013');
  assert(c.effCost(c.G.ai, bolt, 0) === bolt.cost + 2 && c.effCost(c.G.ai, bolt, 1) === bolt.cost,
    '同名複本只封 1 張（另一張費用不變）');
  c.G.ai.hand = ['DC01-008', 'DC01-013']; c.G.ai.embargo = { idx: 1, id: 'DC01-013' };
  c.handRemove(c.G.ai, 0);
  assert(c.G.ai.embargo.idx === 0 && c.G.ai.hand[0] === 'DC01-013', '前列卡離手後封緘索引自動前移');
  c.handRemove(c.G.ai, 0);
  assert(c.G.ai.embargo === null, '被封緘的卡離手後封緘解除');

  // 費用修正顯示層：costModInfo 彙整原費→現費與原因；無修正回 null（不增噪音）
  c.newGame(); c.G.me.hand = ['DC01-013', 'DC01-008']; c.G.me.embargo = { idx: 0, id: 'DC01-013' }; c.G.me.discount = {};
  const cmUp = c.costModInfo(c.G.me, bolt, 0);
  assert(cmUp && cmUp.base === bolt.cost && cmUp.eff === bolt.cost + 2 && cmUp.kind === '加費'
    && cmUp.aria.includes('原費 ' + bolt.cost) && cmUp.aria.includes('現費 ' + (bolt.cost + 2)) && cmUp.aria.includes('封緘 +2'),
    '費用顯示：封緘加費原費→現費＋原因＋aria 完整朗讀');
  assert(c.costModInfo(c.G.me, c.byId('DC01-008'), 1) === null, '費用顯示：無修正回 null，維持原顯示');
  c.G.me.embargo = null; c.G.me.discount = { 'DC01-013': 2 };
  const cmDown = c.costModInfo(c.G.me, bolt, 0);
  assert(cmDown && cmDown.eff === Math.max(0, bolt.cost - 2) && cmDown.kind === '減費' && cmDown.aria.includes('時空通關令 -2'),
    '費用顯示：時空通關令減費原費→現費＋原因');
  c.G.me.embargo = { idx: 0, id: 'DC01-013' };
  const cmMix = c.costModInfo(c.G.me, bolt, 0);
  assert(cmMix && cmMix.eff === bolt.cost && cmMix.kind === '增減相抵' && cmMix.reasons.length === 2,
    '費用顯示：加減相抵仍列兩項原因');
  const cmHtml = c.cardHTML(bolt, '', cmUp);
  assert(cmHtml.includes('費用 ' + bolt.cost + ' → ' + (bolt.cost + 2)) && cmHtml.includes('▲ 加費') && cmHtml.includes('封緘 +2'),
    '費用顯示：卡面文字含原費→現費、符號標籤與原因（不只靠顏色）');
  assert(!c.cardHTML(bolt).includes('cost-mod'), '費用顯示：無修正卡面不加費用修正列');
}

console.log(failures ? `\n${failures} 項失敗` : '\n全部測試通過');
process.exit(failures ? 1 : 0);
