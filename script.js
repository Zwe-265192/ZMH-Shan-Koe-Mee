/* ============ Zwe Myat Htet Shan Koe Mee v5 - Betting ============ */
const SUITS = ['♠','♥','♦','♣'];
const RANKS = ['2','3','4','5','6','7','8','9','10','J','Q','K','A'];
const SUIT_POWER = {'♠':4, '♥':3, '♦':2, '♣':1};
const AVATARS = ['🧑‍🦱','👩','🧔','👱‍♀️','🧑‍🦰','👨‍🦳','👩‍🦱'];
const START_MONEY = 1000;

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

/* ============ State ============ */
const state = {
  players: [],
  bankerIndex: 0,
  deck: [],
  round: 0,
  phase: 'setup',
  humanIndex: 0,
  log: [],
  currentBet: 0,   // လူသား လောင်းထားတဲ့ ပမာဏ
  pendingBet: 0,   // ရွေးချယ်ဆဲ ပမာဏ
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
const nextBtn = $('nextBtn');
const confirmBetBtn = $('confirmBetBtn');
const myMoneyEl = $('myMoney');
const currentBetEl = $('currentBet');
const potDisplay = $('potDisplay');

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
    avatar: AVATARS[i % AVATARS.length],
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
  state.currentBet = 0;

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
  state.pendingBet = 0;

  // လူသားရဲ့ ပိုက်ဆံနဲ့ ကိုက်ညီတဲ့ ခလုတ်များ ဖွင့်/ပိတ်
  document.querySelectorAll('.bet-btn').forEach(btn => {
    btn.classList.remove('active');
    const amount = btn.dataset.bet === 'all'
      ? state.players[state.humanIndex].money
      : parseInt(btn.dataset.bet);
    btn.disabled = amount > state.players[state.humanIndex].money || amount <= 0;
  });

  // ဒိုင်က လူသားမဟုတ်ရင် လောင်းခွင့်ပြု
  if (state.players[state.bankerIndex].isHuman) {
    betArea.classList.add('hidden');
    return;
  }
}

document.querySelectorAll('.bet-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    if (btn.disabled) return;
    const me = state.players[state.humanIndex];
    let amount = btn.dataset.bet === 'all' ? me.money : parseInt(btn.dataset.bet);
    amount = Math.min(amount, me.money);
    if (amount <= 0) return;

    document.querySelectorAll('.bet-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.pendingBet = amount;
    confirmBetBtn.disabled = false;
    currentBetEl.textContent = amount;
  });
});

confirmBetBtn.addEventListener('click', () => {
  const me = state.players[state.humanIndex];
  if (state.pendingBet <= 0 || state.pendingBet > me.money) return;

  state.currentBet = state.pendingBet;
  me.bet = state.currentBet;
  me.money -= state.currentBet;
  myMoneyEl.textContent = me.money;

  betArea.classList.add('hidden');
  potDisplay.classList.remove('hidden');
  potDisplay.textContent = `💰 ${state.currentBet}`;

  // ဖဲလှန်ကြည့်ခြင်း စတင်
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
  potDisplay.classList.add('hidden');

  state.players.forEach(p => {
    p.hand = [state.deck.pop(), state.deck.pop()];
    p.peeked = [false, false];
    p.declared = false;
    p.bet = 0;
  });

  // လူသားသေဆုံးပြီးရင် ဂိမ်းပြီး
  if (state.players[state.humanIndex].money <= 0) {
    endGame('သင့်ပိုက်ဆံ ကုန်သွားပါပြီ။ ဂိမ်းပြီးဆုံးပါပြီ။');
    return;
  }

  const banker = state.players[state.bankerIndex];
  $('roundLabel').textContent = `အလှည့် ${state.round}`;
  $('bankerLabel').textContent = `ဒိုင်- ${banker.name}`;
  addLog(`— အလှည့် ${state.round} · ဒိုင်- ${banker.name} —`, 'info');

  myMoneyEl.textContent = state.players[state.humanIndex].money;
  currentBetEl.textContent = '0';

  if (banker.isHuman) {
    // လူသားက ဒိုင် - AI ကစားသမားတွေ လောင်းကြေး သတ်မှတ်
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

/* AI ကစားသမားများ လောင်းကြေး သတ်မှတ်ခြင်း */
function aiPlaceBets() {
  state.players.forEach((p, i) => {
    if (p.isHuman || i === state.bankerIndex) return;
    if (p.money <= 0) return;
    const maxBet = Math.min(p.money, 200);
    const options = [10, 50, 100, 200].filter(v => v <= maxBet);
    if (options.length === 0) return;
    // ရမှတ်ကောင်းရင် ပိုလောင်း
    const base = options[Math.floor(Math.random() * options.length)];
    p.bet = base;
    p.money -= base;
  });
}

/* ============ ဖဲလှန်ကြည့်ခြင်း ============ */
function startPeekPhase() {
  state.phase = 'peek';
  const me = state.players[state.humanIndex];
  renderTable();
  addLog('သင့်ဖဲကို လှန်ကြည့်ပါ (ဖဲကို နှိပ်ပါ)။', 'info');

  // AI ကစားသမားများ လောင်းကြေး (လူသားက ဒိုင်မဟုတ်ရင်)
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
};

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
}

bankerDrawBtn.addEventListener('click', () => {
  const banker = state.players[state.bankerIndex];
  if (banker.hand.length >= 3) return;
  banker.hand.push(state.deck.pop());
  renderTable();
  addLog(`ဒိုင် ဖဲတစ်ချပ် ဆွဲလိုက်တယ်။ ရမှတ်- ${calcScore(banker.hand)} မှတ်။`);
  if (banker.hand.length >= 3) bankerDrawBtn.disabled = true;
});

checkBtn.addEventListener('click', () => {
  bankerArea.classList.add('hidden');
  settleRound();
});

/* ============ ရလဒ် + လောင်းကြေး ဖြေရှင်းခြင်း ============ */
function settleRound() {
  state.phase = 'done';
  const banker = state.players[state.bankerIndex];
  const results = [];

  // လောင်းကြေး စုစုပေါင်း (ဒိုင်က ခံရမယ့် ပမာဏ)
  let totalBets = 0;
  state.players.forEach((p, i) => {
    if (i !== state.bankerIndex) totalBets += p.bet;
  });

  state.players.forEach((p, i) => {
    if (i === state.bankerIndex) return;
    if (p.declared) {
      // ကြေညာသူက အနိုင်ရ - လောင်းကြေး ၂ ဆ ရ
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

  // လူသားရဲ့ ပိုက်ဆံ အသစ်
  const me = state.players[state.humanIndex];
  myMoneyEl.textContent = me.money;

  addLog(results.join(''));
  addLog(`💰 ဒိုင် ${banker.name} ရဲ့ ပိုက်ဆံ- ${banker.money} ကျပ်`, 'money');
  renderTable(true);
  nextBtn.classList.remove('hidden');
  state.bankerIndex = (state.bankerIndex + 1) % state.players.length;

  // ပိုက်ဆံကုန်သူများ စစ်ဆေး
  checkBankrupt();
}

function checkBankrupt() {
  const me = state.players[state.humanIndex];
  if (me.money <= 0) {
    setTimeout(() => endGame('သင့်ပိုက်ဆံ ကုန်သွားပါပြီ။ ဂိမ်းပြီးဆုံးပါပြီ။'), 100);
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
function renderMiniCard(card, hidden, playerIndex, cardIndex, clickable) {
  if (hidden) {
    const cls = clickable ? 'mini-card back clickable' : 'mini-card back';
    const onclick = clickable ? `onclick="peekCard(${playerIndex},${cardIndex})"` : '';
    return `<div class="${cls}" ${onclick}></div>`;
  }
  const red = ['♥','♦'].includes(card.suit);
  return `<div class="mini-card ${red ? 'red' : ''}">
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
      const clickable = isMe && state.phase === 'peek' && !p.peeked[ci];
      return renderMiniCard(c, hidden, i, ci, clickable);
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
        ${p.avatar}
      </div>
      <div class="seat-name">${p.name}</div>
      <div class="seat-money">💵 ${p.money}</div>
      ${betDisplay}
      <div class="seat-cards">${cardsHtml}</div>
      <div class="seat-score">${scoreText}</div>
    </div>`;
  }).join('');
}

function addLog(msg, cls = '') {
  state.log.push(`<div class="${cls}">${msg}</div>`);
  logEl.innerHTML = state.log.join('');
  logEl.scrollTop = logEl.scrollHeight;
}
