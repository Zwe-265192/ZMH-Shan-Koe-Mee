/* ============ Zwe Myat Htet Shan Koe Mee v6 ============ */
const SUITS = ['♠','♥','♦','♣'];
const RANKS = ['2','3','4','5','6','7','8','9','10','J','Q','K','A'];
const SUIT_POWER = {'♠':4, '♥':3, '♦':2, '♣':1};
const START_MONEY = 1000;
const MIN_BET = 10;
const BANKER_WARN_THRESHOLD = 5000;
const BANKER_WARN_LIMIT = 3;

const cardValue = r => r === 'A' ? 1 : ['10','J','Q','K'].includes(r) ? 0 : parseInt(r);
const calcScore = hand => hand.reduce((s,c) => s + cardValue(c.rank), 0) % 10;
const hasNatural = hand => hand.length === 2 && [8,9].includes(calcScore(hand));
const rankWeight = r => RANKS.indexOf(r);

function compareHands(a, b) {
  const sa = calcScore(a), sb = calcScore(b);
  if (sa !== sb) return sa - sb;
  if (a.length !== b.length) return b.length - a.length;
  const ma = Math.max(...a.map(c => rankWeight(c.rank)));
  const mb = Math.max(...b.map(c => rankWeight(c.rank)));
  if (ma !== mb) return ma - mb;
  const ca = a.find(c => rankWeight(c.rank) === ma);
  const cb = b.find(c => rankWeight(c.rank) === mb);
  return SUIT_POWER[ca.suit] - SUIT_POWER[cb.suit];
}

/* ============ Cartoon avatars (SVG) ============ */
const AVATAR_SVGS = [
  // 1 - မျက်မှန် ကာတွန်း
  `<svg viewBox="0 0 100 100"><circle cx="50" cy="55" r="35" fill="#fcd34d"/><circle cx="38" cy="50" r="8" fill="#1e293b"/><circle cx="62" cy="50" r="8" fill="#1e293b"/><circle cx="40" cy="48" r="3" fill="#fff"/><circle cx="64" cy="48" r="3" fill="#fff"/><path d="M38 70 Q50 80 62 70" stroke="#78350f" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="30" cy="62" r="4" fill="#f87171" opacity="0.6"/><circle cx="70" cy="62" r="4" fill="#f87171" opacity="0.6"/></svg>`,
  // 2 - မိန်းကလေး
  `<svg viewBox="0 0 100 100"><circle cx="50" cy="55" r="35" fill="#fbbf24"/><path d="M15 40 Q50 -10 85 40 L85 30 Q50 -20 15 30 Z" fill="#78350f"/><circle cx="38" cy="52" r="5" fill="#1e293b"/><circle cx="62" cy="52" r="5" fill="#1e293b"/><circle cx="39" cy="50" r="2" fill="#fff"/><circle cx="63" cy="50" r="2" fill="#fff"/><path d="M40 68 Q50 76 60 68" stroke="#dc2626" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="30" cy="62" r="4" fill="#f87171" opacity="0.6"/><circle cx="70" cy="62" r="4" fill="#f87171" opacity="0.6"/></svg>`,
  // 3 - မုတ်ဆိတ်
  `<svg viewBox="0 0 100 100"><circle cx="50" cy="55" r="35" fill="#fcd34d"/><path d="M20 78 Q50 100 80 78 Q80 95 50 98 Q20 95 20 78 Z" fill="#451a03"/><circle cx="38" cy="50" r="5" fill="#1e293b"/><circle cx="62" cy="50" r="5" fill="#1e293b"/><path d="M42 65 L58 65" stroke="#78350f" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`,
  // 4 - ခေါင်းစွပ်
  `<svg viewBox="0 0 100 100"><circle cx="50" cy="55" r="35" fill="#fcd34d"/><path d="M18 35 Q50 10 82 35 L78 42 Q50 22 22 42 Z" fill="#1e40af"/><circle cx="38" cy="52" r="5" fill="#1e293b"/><circle cx="62" cy="52" r="5" fill="#1e293b"/><circle cx="39" cy="50" r="2" fill="#fff"/><circle cx="63" cy="50" r="2" fill="#fff"/><path d="M40 68 Q50 76 60 68" stroke="#78350f" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`,
  // 5 - မျက်မှန် မိန်းကလေး
  `<svg viewBox="0 0 100 100"><circle cx="50" cy="55" r="35" fill="#fbbf24"/><path d="M15 45 Q50 0 85 45 L82 38 Q50 -5 18 38 Z" fill="#7c2d12"/><rect x="28" y="45" width="18" height="14" rx="4" fill="none" stroke="#1e293b" stroke-width="2"/><rect x="54" y="45" width="18" height="14" rx="4" fill="none" stroke="#1e293b" stroke-width="2"/><line x1="46" y1="52" x2="54" y2="52" stroke="#1e293b" stroke-width="2"/><circle cx="37" cy="52" r="3" fill="#1e293b"/><circle cx="63" cy="52" r="3" fill="#1e293b"/><path d="M42 72 Q50 78 58 72" stroke="#dc2626" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`,
  // 6 - သက်ကြီး
  `<svg viewBox="0 0 100 100"><circle cx="50" cy="55" r="35" fill="#fcd34d"/><path d="M18 38 Q50 15 82 38 L80 45 Q50 25 20 45 Z" fill="#94a3b8"/><circle cx="38" cy="52" r="5" fill="#1e293b"/><circle cx="62" cy="52" r="5" fill="#1e293b"/><path d="M42 68 Q50 74 58 68" stroke="#78350f" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="30" cy="60" r="4" fill="#f87171" opacity="0.5"/><circle cx="70" cy="60" r="4" fill="#f87171" opacity="0.5"/></svg>`,
  // 7 - ပြုံးနေတဲ့ ကောင်လေး
  `<svg viewBox="0 0 100 100"><circle cx="50" cy="55" r="35" fill="#fbbf24"/><path d="M15 40 Q50 20 85 40 L85 30 Q50 12 15 30 Z" fill="#78350f"/><circle cx="38" cy="52" r="6" fill="#1e293b"/><circle cx="62" cy="52" r="6" fill="#1e293b"/><circle cx="39" cy="49" r="2.5" fill="#fff"/><circle cx="63" cy="49" r="2.5" fill="#fff"/><path d="M38 68 Q50 80 62 68" stroke="#78350f" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`,
];

/* ============ State ============ */
const state = {
  players: [],
  bankerIndex: 0,
  deck: [],
  round: 0,
  phase: 'setup',
  humanIndex: 0,
  log: [],
  currentBet: 0,
  pendingBet: 0,
  bankerWarnings: 0,
};

const $ = id => document.getElementById(id);
const seatsEl = $('seats');
const logEl = $('log');
const actionArea = $('actionArea');
const bankerArea = $('bankerArea');
const betArea = $('betArea');
const drawBtn = $('drawBtn');
const standBtn = $('standBtn');
const declareBtn = $('declareBtn');
const bankerDrawBtn = $('bankerDrawBtn');
const checkBtn = $('checkBtn');
const warnBtn = $('warnBtn');
const nextBtn = $('nextBtn');
const confirmBetBtn = $('confirmBetBtn');
const betInput = $('betInput');
const myMoneyEl = $('myMoney');
const currentBetEl = $('currentBet');
const potDisplay = $('potDisplay');
const cardOverlay = $('cardOverlay');
const bigCard = $('bigCard');

/* ============ Setup ============ */
let selectedCount = 0;
document.querySelectorAll('.count-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    selectedCount = parseInt(btn.dataset.count);
    document.querySelectorAll('.count-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    $('startBtn').disabled = false;
  });
});
$('startBtn').addEventListener('click', () => {
  const name = ($('playerName').value || 'Zwe Myat Htet').trim();
  initGame(selectedCount, name);
});

/* ============ နေရာချထားမှု ============ */
function computeSeatPositions(count) {
  const positions = [];
  const startAngle = 90;
  const step = 360 / count;
  for (let i = 0; i < count; i++) {
    const angle = (startAngle + i * step) * Math.PI / 180;
    const radius = 44;
    const x = 50 + radius * Math.cos(angle);
    const y = 50 + radius * Math.sin(angle);
    positions.push({ x, y });
  }
  return positions;
}

/* ============ Init ============ */
function initGame(count, myName) {
  state.players = Array.from({ length: count }, (_, i) => ({
    name: i === 0 ? myName : `ကစားသမား ${i + 1}`,
    isHuman: i === 0,
    avatarIdx: i % AVATAR_SVGS.length,
    hand: [],
    peeked: [],
    declared: false,
    seatPos: null,
    money: START_MONEY,
    bet: 0,
  }));
  state.humanIndex = 0;
  state.bankerIndex = Math.floor(Math.random() * count);
  state.round = 0;
  state.bankerWarnings = 0;
  const positions = computeSeatPositions(count);
  state.players.forEach((p, i) => { p.seatPos = positions[i]; });
  $('setup').classList.add('hidden');
  $('game').classList.remove('hidden');
  startNewRound();
}

function buildDeck() {
  const d = [];
  for (const s of SUITS) for (const r of RANKS) d.push({ rank: r, suit: s });
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
}

/* ============ လောင်းကြေး UI ============ */
function showBetArea() {
  betArea.classList.remove('hidden');
  confirmBetBtn.disabled = true;
  state.pendingBet = MIN_BET;
  betInput.value = MIN_BET;
  const me = state.players[state.humanIndex];

  // လူသားရဲ့ ပိုက်ဆံနဲ့ ကိုက်ညီအောင် limit
  betInput.max = me.money;
  if (me.money < MIN_BET) {
    addLog(`သင့်ပိုက်ဆံ ${me.money} ကျပ်သာ ကျန်တော့တယ်။ အနည်းဆုံး ${MIN_BET} လိုအပ်တယ်။`, 'warn');
    betArea.classList.add('hidden');
    return;
  }
}

function updatePendingBet(val) {
  const me = state.players[state.humanIndex];
  let amount = Math.max(MIN_BET, Math.min(me.money, Math.floor(val) || MIN_BET));
  state.pendingBet = amount;
  betInput.value = amount;
  confirmBetBtn.disabled = amount < MIN_BET || amount > me.money;
  currentBetEl.textContent = amount;
}

$('betMinus').addEventListener('click', () => updatePendingBet(state.pendingBet - 10));
$('betPlus').addEventListener('click', () => updatePendingBet(state.pendingBet + 10));
betInput.addEventListener('input', () => updatePendingBet(parseInt(betInput.value)));

document.querySelectorAll('.bet-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const me = state.players[state.humanIndex];
    let amount = btn.dataset.bet === 'all' ? me.money : parseInt(btn.dataset.bet);
    updatePendingBet(amount);
    document.querySelectorAll('.bet-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
});

confirmBetBtn.addEventListener('click', () => {
  const me = state.players[state.humanIndex];
  if (state.pendingBet < MIN_BET || state.pendingBet > me.money) return;
  state.currentBet = state.pendingBet;
  me.bet = state.currentBet;
  me.money -= state.currentBet;
  myMoneyEl.textContent = me.money;
  betArea.classList.add('hidden');
  potDisplay.classList.remove('hidden');
  potDisplay.textContent = `💰 ${state.currentBet}`;
  startPeekPhase();
});

/* ============ ဖဲစတင်ခြင်း ============ */
function startNewRound() {
  state.round++;
  state.deck = buildDeck();
  state.log = [];
  logEl.innerHTML = '';
  nextBtn.classList.add('hidden');
  actionArea.classList.add('hidden');
  bankerArea.classList.add('hidden');
  betArea.classList.add('hidden');
  drawBtn.classList.add('hidden');
  standBtn.classList.add('hidden');
  declareBtn.classList.add('hidden');
  warnBtn.classList.add('hidden');
  potDisplay.classList.add('hidden');

  state.players.forEach(p => {
    p.hand = [state.deck.pop(), state.deck.pop()];
    p.peeked = [false, false];
    p.declared = false;
    p.bet = 0;
  });

  if (state.players[state.humanIndex].money <= 0) {
    endGame('သင့်ပိုက်ဆံ ကုန်သွားပါပြီ။');
    return;
  }

  const banker = state.players[state.bankerIndex];
  $('roundLabel').textContent = `အလှည့် ${state.round}`;
  $('bankerLabel').textContent = `ဒိုင်- ${banker.name} | ⚠️ ${state.bankerWarnings}/3`;
  addLog(`— အလှည့် ${state.round} · ဒိုင်- ${banker.name} —`, 'info');

  myMoneyEl.textContent = state.players[state.humanIndex].money;
  currentBetEl.textContent = '0';

  if (banker.isHuman) {
    state.phase = 'banker-turn';
    aiPlaceBets();
    renderTable();
    addLog('သင်က ဒိုင်ပါ။ ကစားသမားများ လောင်းကြေးထားပြီးပါပြီ။', 'info');
    showBankerControls();
  } else {
    state.phase = 'betting';
    renderTable();
    addLog('ဖဲမလှန်ခင် လောင်းကြေး ရွေးပါ။', 'info');
    showBetArea();
  }
}

function aiPlaceBets() {
  state.players.forEach((p, i) => {
    if (p.isHuman || i === state.bankerIndex) return;
    if (p.money < MIN_BET) return;
    const maxBet = Math.min(p.money, 200);
    const options = [10, 50, 100, 200].filter(v => v <= maxBet);
    if (options.length === 0) return;
    const base = options[Math.floor(Math.random() * options.length)];
    p.bet = base;
    p.money -= base;
  });
}

/* ============ Swipe-to-reveal ============ */
function startPeekPhase() {
  state.phase = 'peek';
  const me = state.players[state.humanIndex];
  renderTable();
  addLog('သင့်ဖဲကို ပွတ်ဆွဲပြီး လှန်ကြည့်ပါ (ဖဲကို ဘယ်/ညာ ဆွဲပါ)။', 'info');

  if (!state.players[state.bankerIndex].isHuman) {
    aiPlaceBets();
    renderTable();
  }

  if (hasNatural(me.hand)) {
    addLog(`🎉 သင့်မှာ ၂ ချပ်ဖြင့် ${calcScore(me.hand)} မှတ် ရှိနေပါတယ်။`, 'win');
    declareBtn.classList.remove('hidden');
  }
}

window.peekCard = function(playerIndex, cardIndex) {
  const p = state.players[playerIndex];
  if (!p || !p.isHuman) return;
  if (state.phase !== 'peek') return;
  if (p.peeked[cardIndex]) return;
  p.peeked[cardIndex] = true;
  renderTable();
  checkAllPeeked(p);
};

function checkAllPeeked(p) {
  if (p.peeked.every(Boolean)) {
    state.phase = 'human-turn';
    actionArea.classList.remove('hidden');
    drawBtn.classList.remove('hidden');
    standBtn.classList.remove('hidden');
    const score = calcScore(p.hand);
    addLog(`သင့်ရမှတ်- ${score} မှတ်။ ထပ်ဆွဲမလား?`);
    if (hasNatural(p.hand)) {
      declareBtn.classList.remove('hidden');
      addLog('၈/၉ ရှိပါတယ်။ ကြေညာနိုင်ပါတယ်။', 'win');
    }
  }
}

/* ============ ဖဲကြီးပြသခြင်း ============ */
function showBigCard(card) {
  const red = ['♥','♦'].includes(card.suit);
  bigCard.className = 'big-card' + (red ? ' red' : '');
  bigCard.innerHTML = `<span>${card.rank}</span><small>${card.suit}</small>`;
  cardOverlay.classList.remove('hidden');
  requestAnimationFrame(() => cardOverlay.classList.add('show'));
}

cardOverlay.addEventListener('click', () => {
  cardOverlay.classList.remove('show');
  setTimeout(() => cardOverlay.classList.add('hidden'), 300);
});

/* ============ လူသား လုပ်ဆောင်ချက် ============ */
drawBtn.addEventListener('click', () => {
  if (state.phase !== 'human-turn') return;
  const me = state.players[state.humanIndex];
  if (me.hand.length >= 3) return;
  me.hand.push(state.deck.pop());
  me.peeked.push(true);
  state.phase = 'banker-turn';
  actionArea.classList.add('hidden');
  renderTable();
  addLog(`သင် ဖဲတစ်ချပ် ဆွဲလိုက်တယ်။ ရမှတ်- ${calcScore(me.hand)} မှတ်။`);
  runBankerAI();
});

standBtn.addEventListener('click', () => {
  if (state.phase !== 'human-turn') return;
  state.phase = 'banker-turn';
  actionArea.classList.add('hidden');
  addLog('သင် မဆွဲတော့ဘူး။');
  runBankerAI();
});

declareBtn.addEventListener('click', () => {
  const me = state.players[state.humanIndex];
  if (!hasNatural(me.hand)) return;
  me.declared = true;
  addLog(`🎉 သင် ၂ ချပ်ဖြင့် ${calcScore(me.hand)} မှတ် ကြေညာလိုက်တယ်!`, 'win');
  state.phase = 'done';
  actionArea.classList.add('hidden');
  settleRound();
});

/* ============ ဒိုင် AI ============ */
function runBankerAI() {
  const banker = state.players[state.bankerIndex];
  state.players.forEach((p, i) => {
    if (p.isHuman || i === state.bankerIndex) return;
    if (hasNatural(p.hand)) return;
    if (calcScore(p.hand) <= 5 && p.hand.length < 3) {
      p.hand.push(state.deck.pop());
    }
  });
  if (!hasNatural(banker.hand) && calcScore(banker.hand) <= 5 && banker.hand.length < 3) {
    banker.hand.push(state.deck.pop());
    addLog('ဒိုင် ဖဲတစ်ချပ် ဆွဲလိုက်တယ်။');
  }
  settleRound();
}

/* ============ ဒိုင်က လူသားဖြစ်ခြင်း ============ */
function showBankerControls() {
  bankerArea.classList.remove('hidden');
  bankerDrawBtn.classList.remove('hidden');
  checkBtn.classList.remove('hidden');
  bankerDrawBtn.disabled = false;
  checkBtn.disabled = false;
  updateWarnBtn();
}

function updateWarnBtn() {
  const banker = state.players[state.bankerIndex];
  if (banker.isHuman && banker.money > BANKER_WARN_THRESHOLD && state.bankerWarnings < BANKER_WARN_LIMIT) {
    warnBtn.classList.remove('hidden');
    warnBtn.textContent = `⚠️ Warning ခေါ်မည် (${state.bankerWarnings}/3)`;
  } else {
    warnBtn.classList.add('hidden');
  }
}

bankerDrawBtn.addEventListener('click', () => {
  const banker = state.players[state.bankerIndex];
  if (banker.hand.length >= 3) return;
  banker.hand.push(state.deck.pop());
  renderTable();
  addLog(`ဒိုင် ဖဲတစ်ချပ် ဆွဲလိုက်တယ်။ ရမှတ်- ${calcScore(banker.hand)} မှတ်။`);
  if (banker.hand.length >= 3) bankerDrawBtn.disabled = true;
});

warnBtn.addEventListener('click', () => {
  const banker = state.players[state.bankerIndex];
  if (!banker.isHuman || banker.money <= BANKER_WARN_THRESHOLD) return;
  if (state.bankerWarnings >= BANKER_WARN_LIMIT) return;
  state.bankerWarnings++;
  addLog(`⚠️ Warning ${state.bankerWarnings}/3 ခေါ်လိုက်တယ်! ဒိုင်ပိုက်ဆံ- ${banker.money} ကျပ်`, 'warn');
  $('bankerLabel').textContent = `ဒိုင်- ${banker.name} | ⚠️ ${state.bankerWarnings}/3`;
  updateWarnBtn();
  if (state.bankerWarnings >= BANKER_WARN_LIMIT) {
    addLog('⚠️ Warning ၃ ခါ ပြည့်ပါပြီ! ဒိုင်အလုပ်ပြီးပါပြီ။', 'warn');
    // warning 3 ခါပြည့်ရင် ဒိုင်လွှဲ
    setTimeout(() => {
      bankerArea.classList.add('hidden');
      state.bankerWarnings = 0;
      state.bankerIndex = (state.bankerIndex + 1) % state.players.length;
      addLog(`🔄 ဒိုင်ကို ${state.players[state.bankerIndex].name} ထံ လွှဲလိုက်တယ်။`, 'info');
      startNewRound();
    }, 1500);
  }
});

checkBtn.addEventListener('click', () => {
  bankerArea.classList.add('hidden');
  settleRound();
});

/* ============ ရလဒ် ============ */
function settleRound() {
  state.phase = 'done';
  const banker = state.players[state.bankerIndex];
  const results = [];

  state.players.forEach((p, i) => {
    if (i === state.bankerIndex) return;
    if (p.declared) {
      p.money += p.bet * 2;
      banker.money -= p.bet;
      results.push(`<div class="win">🎉 ${p.name} ၈/၉ ကြေညာ၍ အနိုင်ရ! <span class="money">+${p.bet}</span></div>`);
      return;
    }
    const cmp = compareHands(p.hand, banker.hand);
    const ps = calcScore(p.hand), bs = calcScore(banker.hand);
    if (cmp > 0) {
      p.money += p.bet * 2;
      banker.money -= p.bet;
      results.push(`<div class="win">✅ ${p.name} က ဒိုင်ကို အနိုင်ရ (${ps} vs ${bs}) <span class="money">+${p.bet}</span></div>`);
    } else if (cmp < 0) {
      banker.money += p.bet;
      results.push(`<div class="lose">❌ ဒိုင် က ${p.name} ကို အနိုင်ရ (${bs} vs ${ps}) <span class="money">-${p.bet}</span></div>`);
    } else {
      p.money += p.bet;
      results.push(`<div class="draw">🤝 ${p.name} နှင့် ဒိုင် သရေ <span class="money">±0</span></div>`);
    }
  });

  const me = state.players[state.humanIndex];
  myMoneyEl.textContent = me.money;
  addLog(results.join(''));
  addLog(`💰 ဒိုင် ${banker.name} ရဲ့ ပိုက်ဆံ- ${banker.money} ကျပ်`, 'money');
  renderTable(true);

  // ဒိုင်ပိုက်ဆံ ၀ ဖြစ်ရင် လွှဲ
  if (banker.money <= 0) {
    addLog(`⚠️ ဒိုင် ${banker.name} ရဲ့ ပိုက်ဆံ ကုန်သွားပါပြီ။`, 'warn');
    state.bankerWarnings = 0;
    state.bankerIndex = (state.bankerIndex + 1) % state.players.length;
    addLog(`🔄 ဒိုင်ကို ${state.players[state.bankerIndex].name} ထံ လွှဲလိုက်တယ်။`, 'info');
  }

  nextBtn.classList.remove('hidden');
  if (state.players[state.humanIndex].money <= 0) {
    setTimeout(() => endGame('သင့်ပိုက်ဆံ ကုန်သွားပါပြီ။'), 500);
  }
}

function endGame(msg) {
  nextBtn.classList.add('hidden');
  addLog(`🏁 ${msg}`, 'money');
  const restart = document.createElement('button');
  restart.className = 'primary';
  restart.textContent = 'ပြန်စမည်';
  restart.style.marginTop = '10px';
  restart.onclick = () => location.reload();
  logEl.appendChild(restart);
}

nextBtn.addEventListener('click', startNewRound);

/* ============ ဖဲပြသခြင်း ============ */
function renderMiniCard(card, hidden, playerIndex, cardIndex, clickable, swipeable) {
  if (hidden) {
    const cls = 'mini-card back' + (swipeable ? ' swipe' : '') + (clickable ? ' clickable' : '');
    const hint = swipeable ? '<div class="swipe-hint">⇄</div>' : '';
    return `<div class="${cls}" data-pi="${playerIndex}" data-ci="${cardIndex}">${hint}</div>`;
  }
  const red = ['♥','♦'].includes(card.suit);
  return `<div class="mini-card ${red ? 'red' : ''}" data-pi="${playerIndex}" data-ci="${cardIndex}" data-revealed="1">
    <span>${card.rank}</span><small>${card.suit}</small>
  </div>`;
}

function renderTable(forceReveal = false) {
  const reveal = forceReveal || state.phase === 'done';

  seatsEl.innerHTML = state.players.map((p, i) => {
    const isBanker = i === state.bankerIndex;
    const isMe = p.isHuman;
    const isActive = (state.phase === 'peek' && isMe) || (state.phase === 'human-turn' && isMe);

    const cardsHtml = p.hand.map((c, ci) => {
      let hidden;
      if (isMe) {
        hidden = state.phase === 'peek' && !p.peeked[ci];
      } else {
        hidden = !reveal;
      }
      const canSwipe = isMe && state.phase === 'peek' && !p.peeked[ci];
      return renderMiniCard(c, hidden, i, ci, false, canSwipe);
    }).join('');

    let scoreText = '';
    if (isMe) {
      scoreText = (state.phase === 'peek' && !p.peeked.some(Boolean)) ? '' : calcScore(p.hand) + ' မှတ်';
    } else if (reveal) {
      scoreText = calcScore(p.hand) + ' မှတ်';
    }

    const betDisplay = p.bet > 0 && i !== state.bankerIndex
      ? `<div class="seat-bet">💰 ${p.bet}</div>` : '';

    return `<div class="seat ${isBanker ? 'banker' : ''} ${isMe ? 'me' : ''} ${isActive ? 'active' : ''}"
                 style="left:${p.seatPos.x}%; top:${p.seatPos.y}%;">
      <div class="avatar">
        ${isBanker ? '<div class="crown">👑</div>' : ''}
        ${AVATAR_SVGS[p.avatarIdx]}
      </div>
      <div class="seat-name">${p.name}</div>
      <div class="seat-money">💵 ${p.money}</div>
      ${betDisplay}
      <div class="seat-cards">${cardsHtml}</div>
      <div class="seat-score">${scoreText}</div>
    </div>`;
  }).join('');

  attachSwipeHandlers();
  attachTapHandlers();
}

/* ============ ပွတ်ဆွဲပြီး လှန်ခြင်း ============ */
function attachSwipeHandlers() {
  document.querySelectorAll('.mini-card.swipe').forEach(el => {
    const pi = parseInt(el.dataset.pi);
    const ci = parseInt(el.dataset.ci);
    let startX = 0, startY = 0, dragging = false;

    const onStart = (e) => {
      const pt = e.touches ? e.touches[0] : e;
      startX = pt.clientX; startY = pt.clientY; dragging = true;
      el.style.transition = 'none';
    };
    const onMove = (e) => {
      if (!dragging) return;
      const pt = e.touches ? e.touches[0] : e;
      const dx = pt.clientX - startX;
      const dy = pt.clientY - startY;
      const dist = Math.sqrt(dx*dx + dy*dy);
      el.style.transform = `translate(${dx*0.5}px, ${dy*0.3}px) rotate(${dx*0.3}deg)`;
      el.style.opacity = Math.max(0.4, 1 - dist / 120);
    };
    const onEnd = (e) => {
      if (!dragging) return;
      dragging = false;
      const pt = e.changedTouches ? e.changedTouches[0] : e;
      const dx = pt.clientX - startX;
      const dy = pt.clientY - startY;
      const dist = Math.sqrt(dx*dx + dy*dy);
      el.style.transition = 'transform 0.3s, opacity 0.3s';
      if (dist > 30) {
        // လှန်လိုက်
        el.style.transform = 'translate(0,0) rotate(0)';
        el.style.opacity = 1;
        peekCard(pi, ci);
      } else {
        el.style.transform = 'translate(0,0) rotate(0)';
        el.style.opacity = 1;
      }
    };

    el.addEventListener('mousedown', onStart);
    el.addEventListener('touchstart', onStart, { passive: true });
    document.addEventListener('mousemove', onMove);
    document.addEventListener('touchmove', onMove, { passive: true });
    document.addEventListener('mouseup', onEnd);
    document.addEventListener('touchend', onEnd);
  });
}

/* ============ ဖဲနှိပ်ရင် ကြီးပြခြင်း ============ */
function attachTapHandlers() {
  document.querySelectorAll('.mini-card[data-revealed="1"]').forEach(el => {
    const pi = parseInt(el.dataset.pi);
    const ci = parseInt(el.dataset.ci);
    el.addEventListener('click', () => {
      const p = state.players[pi];
      if (!p) return;
      const card = p.hand[ci];
      if (!card) return;
      // လူသားရဲ့ ဖဲသာ ကြီးပြ
      if (p.isHuman) showBigCard(card);
    });
  });
}

function addLog(msg, cls = '') {
  state.log.push(`<div class="${cls}">${msg}</div>`);
  logEl.innerHTML = state.log.join('');
  logEl.scrollTop = logEl.scrollHeight;
}
