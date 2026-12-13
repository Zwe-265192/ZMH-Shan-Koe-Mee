/* ============ Zwe Myat Htet Shan Koe Mee ============ */
const SUITS = ['♠', '♥', '♦', '♣'];
const RANKS = ['2','3','4','5','6','7','8','9','10','J','Q','K','A'];

const cardValue = (rank) =>
  rank === 'A' ? 1 : ['10','J','Q','K'].includes(rank) ? 0 : parseInt(rank);

const calcScore = (hand) =>
  hand.reduce((s, c) => s + cardValue(c.rank), 0) % 10;

const hasNatural = (hand) => hand.length === 2 && [8, 9].includes(calcScore(hand));

const rankWeight = (rank) => RANKS.indexOf(rank);

function handKey(hand) {
  const natural = hasNatural(hand) ? 1 : 0;
  const score = calcScore(hand);
  const count = -hand.length;
  const maxRank = Math.max(...hand.map(c => rankWeight(c.rank)));
  return [natural, score, count, maxRank];
}

function compareHands(a, b) {
  const ka = handKey(a), kb = handKey(b);
  for (let i = 0; i < ka.length; i++) {
    if (ka[i] !== kb[i]) return ka[i] - kb[i];
  }
  return 0;
}

/* ============ ဂိမ်း state ============ */
const state = {
  players: [],
  bankerIndex: 0,
  deck: [],
  round: 0,
  humanIndex: 0,
  phase: 'setup', // setup | human-turn | settle | done
  pendingDraws: [],
};

/* ============ DOM ============ */
const $ = (id) => document.getElementById(id);
const setupPanel = $('setup');
const gamePanel = $('game');
const tableEl = $('table');
const logEl = $('log');
const drawBtn = $('drawBtn');
const standBtn = $('standBtn');
const nextBtn = $('nextBtn');

let selectedCount = 0;

/* ============ စတင်မျက်နှာပြင် ============ */
document.querySelectorAll('.count-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    selectedCount = parseInt(btn.dataset.count);
    document.querySelectorAll('.count-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    $('startBtn').disabled = false;
  });
});

$('startBtn').addEventListener('click', () => {
  const myName = ($('playerName').value || 'Zwe Myat Htet').trim();
  startGame(selectedCount, myName);
});

/* ============ ဂိမ်းစတင်ခြင်း ============ */
function startGame(count, myName) {
  state.players = [];
  for (let i = 0; i < count; i++) {
    state.players.push({
      name: i === 0 ? myName : `ကစားသမား ${i + 1}`,
      isHuman: i === 0,
      hand: [],
    });
  }
  state.humanIndex = 0;
  state.bankerIndex = Math.floor(Math.random() * count);
  state.round = 0;

  setupPanel.classList.add('hidden');
  gamePanel.classList.remove('hidden');
  newRound();
}

/* ============ ဖဲအသစ် ============ */
function buildDeck() {
  const deck = [];
  for (const s of SUITS) for (const r of RANKS) deck.push({ rank: r, suit: s });
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function newRound() {
  state.round++;
  state.deck = buildDeck();
  state.pendingDraws = [];
  logEl.innerHTML = '';

  state.players.forEach(p => { p.hand = [state.deck.pop(), state.deck.pop()]; });

  $('roundLabel').textContent = `အလှည့် ${state.round}`;
  $('bankerLabel').textContent = `Banker: ${state.players[state.bankerIndex].name}`;

  drawBtn.classList.add('hidden');
  standBtn.classList.add('hidden');
  nextBtn.classList.add('hidden');

  renderTable();

  // သဘာဝအနိုင်ရများ ကို အရင်စစ်
  const humansTurn = !hasNatural(state.players[state.humanIndex].hand);

  // AI များ ဖဲယူမည်ကို အလိုအလျောက် ဆုံးဖြတ် (banker အပါ)
  for (let i = 0; i < state.players.length; i++) {
    const p = state.players[i];
    if (p.isHuman) continue;
    if (hasNatural(p.hand)) continue;
    if (calcScore(p.hand) <= 5) {
      p.hand.push(state.deck.pop());
    }
  }

  if (humansTurn) {
    state.phase = 'human-turn';
    drawBtn.classList.remove('hidden');
    standBtn.classList.remove('hidden');
    drawBtn.disabled = false;
    standBtn.disabled = false;
    logEl.innerHTML = `<div>သင့်အလှည့်- ဖဲယူမလား၊ မယူဘူးလား ရွေးပါ။</div>`;
  } else {
    // သဘာဝရှိပြီးသား
    settleRound();
  }
}

/* ============ လူသား ဖဲယူ/မယူ ============ */
drawBtn.addEventListener('click', () => {
  if (state.phase !== 'human-turn') return;
  const human = state.players[state.humanIndex];
  human.hand.push(state.deck.pop());
  renderTable();
  settleRound();
});

standBtn.addEventListener('click', () => {
  if (state.phase !== 'human-turn') return;
  settleRound();
});

/* ============ ရလဒ်တွက်ချက် ============ */
function settleRound() {
  state.phase = 'settle';
  drawBtn.classList.add('hidden');
  standBtn.classList.add('hidden');

  const banker = state.players[state.bankerIndex];
  const lines = [];

  state.players.forEach((p, i) => {
    if (i === state.bankerIndex) return;
    const cmp = compareHands(p.hand, banker.hand);
    if (cmp > 0) {
      lines.push(`<div class="win">✅ ${p.name} က ${banker.name} ကို အနိုင်ရသည်</div>`);
    } else if (cmp < 0) {
      lines.push(`<div class="lose">❌ ${banker.name} က ${p.name} ကို အနိုင်ရသည်</div>`);
    } else {
      lines.push(`<div class="draw">🤝 ${p.name} နှင့် ${banker.name} သရေကျသည်</div>`);
    }
  });

  logEl.innerHTML = lines.join('');
  renderTable(true);

  nextBtn.classList.remove('hidden');
  state.bankerIndex = (state.bankerIndex + 1) % state.players.length;
  state.phase = 'done';
}

nextBtn.addEventListener('click', () => newRound());

/* ============ ဖဲပြသခြင်း ============ */
function renderCard(card, hidden = false) {
  if (hidden) {
    return `<div class="card" style="background:#1e293b;color:#fbbf24;">?</div>`;
  }
  const red = ['♥', '♦'].includes(card.suit);
  return `<div class="card ${red ? 'red' : ''}">
    <span>${card.rank}</span>
    <small>${card.suit}</small>
  </div>`;
}

function renderTable(reveal = false) {
  const banker = state.players[state.bankerIndex];
  const showAll = reveal || state.phase !== 'human-turn';

  tableEl.innerHTML = state.players.map((p, i) => {
    const isBanker = i === state.bankerIndex;
    const hideHand = !showAll && !p.isHuman && p !== banker ? true : false;

    const cards = p.hand.map(c => renderCard(c, hideHand)).join('');
    const scoreTxt = hideHand ? '?' : calcScore(p.hand);

    return `<div class="seat ${isBanker ? 'banker' : ''}">
      <span class="name">${p.isHuman ? '🧑 ' : '🤖 '}${p.name}${isBanker ? ' (Banker)' : ''}</span>
      ${cards}
      <span class="score">${scoreTxt} မှတ်</span>
    </div>`;
  }).join('');
}
