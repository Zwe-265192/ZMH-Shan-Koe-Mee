/* ============ Zwe Myat Htet Shan Koe Mee v4 - Table Feel ============ */
const SUITS = ['♠','♥','♦','♣'];
const RANKS = ['2','3','4','5','6','7','8','9','10','J','Q','K','A'];
const SUIT_POWER = {'♠':4, '♥':3, '♦':2, '♣':1};
const AVATARS = ['🧑‍🦱','👩','🧔','👱‍♀️','🧑‍🦰','👨‍🦳','👩‍🦱'];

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
  seatPositions: [],
};

const $ = id => document.getElementById(id);
const seatsEl = $('seats');
const logEl = $('log');
const actionArea = $('actionArea');
const bankerArea = $('bankerArea');
const drawBtn = $('drawBtn');
const standBtn = $('standBtn');
const declareBtn = $('declareBtn');
const bankerDrawBtn = $('bankerDrawBtn');
const checkBtn = $('checkBtn');
const nextBtn = $('nextBtn');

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

/* ============ နေရာချထားမှု တွက်ချက်ခြင်း ============ */
/* စားပွဲဝိုင်း အနားမှာ ကစားသမားတွေ ဝိုင်းထိုင်ဖို့ နေရာတွေ တွက်ချက်တယ် */
function computeSeatPositions(count) {
  // လူသားကို အောက်ခြေ (90°) မှာ ထားမယ်၊ ကျန်တဲ့သူတွေ ဝိုင်းပတ်ထားမယ်
  // angle 90 = အောက်ခြေ
  const positions = [];
  const startAngle = 90; // ဒီဂရီ
  const step = 360 / count;
  for (let i = 0; i < count; i++) {
    const angle = (startAngle + i * step) * Math.PI / 180;
    // စက်ဝိုင်းအချင်းဝက် (အလယ်မှ အနားသို့ %)
    const radius = 44; // %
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
  }));
  state.humanIndex = 0;
  state.bankerIndex = Math.floor(Math.random() * count);
  state.round = 0;

  // နေရာများ တွက်ချက်
  const positions = computeSeatPositions(count);
  state.players.forEach((p, i) => {
    p.seatPos = positions[i];
  });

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

function startNewRound() {
  state.round++;
  state.deck = buildDeck();
  state.log = [];
  logEl.innerHTML = '';
  nextBtn.classList.add('hidden');
  actionArea.classList.add('hidden');
  bankerArea.classList.add('hidden');
  drawBtn.classList.add('hidden');
  standBtn.classList.add('hidden');
  declareBtn.classList.add('hidden');

  state.players.forEach(p => {
    p.hand = [state.deck.pop(), state.deck.pop()];
    p.peeked = [false, false];
    p.declared = false;
  });

  const banker = state.players[state.bankerIndex];
  $('roundLabel').textContent = `အလှည့် ${state.round}`;
  $('bankerLabel').textContent = `ဒိုင်- ${banker.name}`;
  addLog(`— အလှည့် ${state.round} စတင်ပါပြီ · ဒိုင်- ${banker.name} —`, 'info');

  const me = state.players[state.humanIndex];

  if (banker.isHuman) {
    state.phase = 'banker-turn';
    renderTable();
    addLog('သင်က ဒိုင်ပါ။ အခြားကစားသမားများ ဖဲဆွဲပြီးပါပြီ။', 'info');
    showBankerControls();
  } else {
    state.phase = 'peek';
    renderTable();
    addLog('သင့်ဖဲကို လှန်ကြည့်ပါ (ဖဲကို နှိပ်ပါ)။', 'info');
    if (hasNatural(me.hand)) {
      addLog(`🎉 သင့်မှာ ၂ ချပ်ဖြင့် ${calcScore(me.hand)} မှတ် ရှိနေပါတယ်။`, 'win');
      declareBtn.classList.remove('hidden');
    }
  }
}

/* ============ ဖဲလှန်ကြည့်ခြင်း ============ */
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

/* ============ ရလဒ် ============ */
function settleRound() {
  state.phase = 'done';
  const banker = state.players[state.bankerIndex];
  const results = [];

  state.players.forEach((p, i) => {
    if (i === state.bankerIndex) return;
    if (p.declared) {
      results.push(`<div class="win">🎉 ${p.name} ၈/၉ ကြေညာ၍ အနိုင်ရသည်!</div>`);
      return;
    }
    const cmp = compareHands(p.hand, banker.hand);
    const ps = calcScore(p.hand), bs = calcScore(banker.hand);
    if (cmp > 0) {
      results.push(`<div class="win">✅ ${p.name} က ဒိုင်ကို အနိုင်ရသည် (${ps} vs ${bs})</div>`);
    } else if (cmp < 0) {
      results.push(`<div class="lose">❌ ဒိုင် က ${p.name} ကို အနိုင်ရသည် (${bs} vs ${ps})</div>`);
    } else {
      results.push(`<div class="draw">🤝 ${p.name} နှင့် ဒိုင် သရေကျသည်</div>`);
    }
  });

  addLog(results.join(''));
  renderTable(true);
  nextBtn.classList.remove('hidden');
  state.bankerIndex = (state.bankerIndex + 1) % state.players.length;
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
    const isPeekPhase = isMe && state.phase === 'peek';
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

    const x = p.seatPos.x;
    const y = p.seatPos.y;

    return `<div class="seat ${isBanker ? 'banker' : ''} ${isMe ? 'me' : ''} ${isActive ? 'active' : ''}"
                 style="left:${x}%; top:${y}%;">
      <div class="avatar">
        ${isBanker ? '<div class="crown">👑</div>' : ''}
        ${p.avatar}
      </div>
      <div class="seat-name">${p.name}</div>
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
