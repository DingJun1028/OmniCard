// OmniCard 競技場 v1.3 (M2) 自動測試：node/linkedom
// 用法：npm install --no-save linkedom && node tests/test-arena.mjs（linkedom 未列入 package.json，不進 CI pnpm test）
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';
import { parseHTML } from 'linkedom';

const here = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(here, '../arena/omnicard-arena-v1.3.html'), 'utf8');
const script = html.match(/<script>([\s\S]*)<\/script>/)[1];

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

function loadArena(seed) {
  const { window } = parseHTML(html);
  window.localStorage = localStorageStub;
  window.scrollTo = () => {};
  const sandbox = {
    window, document: window.document, localStorage: localStorageStub,
    console, setTimeout, clearTimeout, __rand: mulberry32(seed),
  };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext('Math.random = __rand;', sandbox);
  vm.runInContext(script, sandbox, { filename: 'omnicard-arena-v1.3.html<script>' });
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
      if (c.effCost(c.G.me, def) <= c.G.me.cpu && c.playCard('me', i)) { played = true; break; }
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
  assert(c.document.querySelectorAll('#rewardGrid .reward-box').length === 18, '獎勵框 18 個');
  assert(c.document.querySelectorAll('#collGrid > div').length === 53, '收藏冊列出 53 張');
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

console.log(failures ? `\n${failures} 項失敗` : '\n全部測試通過');
process.exit(failures ? 1 : 0);
