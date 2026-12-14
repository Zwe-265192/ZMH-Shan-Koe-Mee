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
  const step = 360 /
