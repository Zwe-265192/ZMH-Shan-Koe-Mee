/* ============ Zwe Myat Htet Shan Koe Mee v2 ============ */
const SUITS = ['♠','♥','♦','♣'];
const RANKS = ['2','3','4','5','6','7','8','9','10','J','Q','K','A'];
const SUIT_POWER = {'♠':4, '♥':3, '♦':2, '♣':1};

const cardValue = r => r==='A'?1 : ['10','J','Q','K'].includes(r)?0 : parseInt(r);
const calcScore = hand => hand.reduce((s,c)=>s+cardValue(c.rank),0)%10;
const hasNatural = hand => hand.length===2 && [8,9].includes(calcScore(hand));
const rankWeight = r => RANKS.indexOf(r);

function compareHands(a,b){
  const sa=calcScore(a), sb=calcScore(b);
  if(sa!==sb) return sa-sb;
  if(a.length!==b.length) return b.length-a.length; // ဖဲနည်းတဲ့သူ အနိုင်ရ
  const ma=Math.max(...a.map(c=>rankWeight(c.rank)));
  const mb=Math.max(...b.map(c=>rankWeight(c.rank)));
  if(ma!==mb) return ma-mb;
  const ca=a.find(c=>rankWeight(c.rank)===ma);
  const cb=b.find(c=>rankWeight(c.rank)===mb);
  return SUIT_POWER[ca.suit]-SUIT_POWER[cb.suit];
}

/* ============ State ============ */
const state = {
  players:[], bankerIndex:0, deck:[], round:0,
  phase:'setup', // setup | peek | draw | banker | reveal | done
  peeked:0, // လှန်ကြည့်ပြီးတဲ့ ဖဲအရေအတွက်
  activePlayer:0, // လက်ရှိ အလှည့်ကျသူ (ဒိုင်မဟုတ်)
  log:[]
};

const $ = id => document.getElementById(id);

/* ============ စတင် ============ */
let selectedCount=0;
document.querySelectorAll('.count-btn').forEach(btn=>{
  btn.onclick=()=>{
    selectedCount=+btn.dataset.count;
    document.querySelectorAll('.count-btn').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    $('startBtn').disabled=false;
  };
});
$('startBtn').onclick=()=>{
  const name=($('playerName').value||'Zwe Myat Htet').trim();
  initGame(selectedCount, name);
};

function initGame(count, myName){
  state.players = Array.from({length:count},(_,i)=>({
    name: i===0?myName:`ကစားသမား${i+1}`,
    isHuman: i===0, hand:[], revealed:false, peeked:[false,false]
  }));
  state.bankerIndex = Math.floor(Math.random()*count);
  state.round = 0;
  $('setup').classList.add('hidden');
  $('game').classList.remove('hidden');
  newRound();
}

function newRound(){
  state.round++;
  state.deck = buildDeck();
  state.log = [];
  state.peeked = 0;
  state.phase = 'peek';

  const me = state.players.find(p=>p.isHuman);
  state.players.forEach(p=>{ p.hand=[state.deck.pop(),state.deck.pop()]; p.revealed=false; p.peeked=[false,false]; });

  $('roundLabel').textContent = `အလှည့် ${state.round}`;
  const banker = state.players[state.bankerIndex];
  $('bankerLabel').textContent = `ဒိုင်- ${banker.name}`;

  // လူသားက ဒိုင်ဖြစ်ရင် ဒိုင်လုပ်ဆောင်ချက်ကို ပြမယ်
  const humanIsBanker = state.players[state.bankerIndex].isHuman;

  renderTable(true); // ဖုံးထားတဲ့အခြေအနေနဲ့ ပြမယ်
  addLog(`— အလှည့် ${state.round} စတင်ပါပြီ၊ ဒိုင်- ${banker.name} —`);

  if(hasNatural(me.hand)){
    addLog(`🎉 သင့်မှာ ၂ ချပ်နဲ့ ${calcScore(me.hand)} မှတ် ရှိလို့ ချက်ချင်း ကြေညာနိုင်ပါတယ်!`, 'win');
    $('declareBtn').classList.remove('hidden');
  }

  $('actionArea').classList.remove('hidden');
  $('bankerArea').classList.add('hidden');
  $('drawBtn').classList.add('hidden');
  $('standBtn').classList.add('hidden');
  $('nextBtn').classList.add('hidden');

  if(humanIsBanker){
    $('actionArea').classList.add('hidden');
    startBankerTurn();
  } else {
    addLog('သင့်ဖဲကို လှန်ကြည့်ပါ (ဖဲနှစ်ချပ်ကို နှိပ်ပါ)၊ ပြီးရင် ဆက်လုပ်ဖို့ ရွေးပါ။');
  }
}

function buildDeck(){
  const d=[];
  for(const s of SUITS) for(const r of RANKS) d.push({rank:r,suit:s});
  for(let i=d.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [d[i],d[j]]=[d[j],d[i]]; }
  return d;
}

/* ============ ဖဲလှန်ကြည့်ခြင်း ============ */
function peekCard(playerIndex, cardIndex){
  if(state.phase!=='peek' || playerIndex!==state.players.findIndex(p=>p.isHuman)) return;
  const p = state.players[playerIndex];
  if(p.peeked[cardIndex]) return;
  p.peeked[cardIndex]=true;
  state.peeked++;
  renderTable();

  if(state.peeked>=2){
    // နှစ်ချပ်လုံး လှန်ပြီးရင် ထပ်ဆွဲမလား ရွေးခွင့်ပြု
    state.phase='draw';
    $('drawBtn').classList.remove('hidden');
    $('standBtn').classList.remove('hidden');
    addLog(`သင့်ရမှတ်: ${calcScore(p.hand)} မှတ်။ ထပ်ဆွဲမလား?`);
    if(hasNatural(p.hand)) $('declareBtn').classList.remove('hidden');
  }
}

/* ============ လူသား လုပ်ဆောင်ချက် ============ */
$('drawBtn').onclick=()=>{
  const me = state.players.find(p=>p.isHuman);
  if(me.hand.length>=3) return;
  me.hand.push(state.deck.pop());
  me.peeked.push(true);
  state.phase='banker';
  hideHumanControls();
  renderTable();
  addLog(`သင် ဖဲတစ်ချပ် ဆွဲလိုက်တယ်၊ လက်ရှိရမှတ် ${calcScore(me.hand)} မှတ်။`);
  runBankerAI();
};

$('standBtn').onclick=()=>{
  state.phase='banker';
  hideHumanControls();
  addLog('သင် မဆွဲတော့ဘူး၊ ဒိုင်ကို စစ်ဆေးခွင့်ပြုလိုက်တယ်။');
  runBankerAI();
};

$('declareBtn').onclick=()=>{
  const me = state.players.find(p=>p.isHuman);
  if(!hasNatural(me.hand)) return;
  addLog(`🎉 သင် ၂ ချပ်နဲ့ ${calcScore(me.hand)} မှတ် ကြေညာလိုက်တယ်!`, 'win');
  state.phase='done';
  hideHumanControls();
  endRound();
};

function hideHumanControls(){
  $('drawBtn').classList.add('hidden');
  $('standBtn').classList.add('hidden');
  $('declareBtn').classList.add('hidden');
}

/* ============ ဒိုင် AI ============ */
function runBankerAI(){
  const banker = state.players[state.bankerIndex];
  const me = state.players.find(p=>p.isHuman);
  const others = state.players.filter(p=>!p.isHuman && p!==banker);

  // အခြား AI တွေ ပထမ ဆွဲမလား ဆုံးဖြတ်
  others.forEach(p=>{
    if(hasNatural(p.hand)) return;
    if(calcScore(p.hand)<=5) p.hand.push(state.deck.pop());
  });

  // ဒိုင်က သူ့ဖဲကို စစ်ဆေးတယ်
  let bankerScore = calcScore(banker.hand);
  // ဒိုင်က လူသားကို စစ်ဆေးမလား (ရမှတ်နိမ့်ရင် ဆွဲမယ်၊ ပြီးမှ စစ်မယ်)
  if(bankerScore<=5 && banker.hand.length<3){
    banker.hand.push(state.deck.pop());
    bankerScore = calcScore(banker.hand);
    addLog(`ဒိုင် ဖဲတစ်ချပ် ဆွဲလိုက်တယ်။`);
  }

  // စစ်ဆေးခြင်း ရလဒ်
  const results = [];
  [me, ...others].forEach(p=>{
    const cmp = compareHands(p.hand, banker.hand);
    if(cmp>0){
      results.push(`<div class="win">✅ ${p.name} က ဒိုင်ကို အနိုင်ရတယ် (${calcScore(p.hand)} vs ${bankerScore})</div>`);
    } else if(cmp<0){
      results.push(`<div class="lose">❌ ဒိုင် က ${p.name} ကို အနိုင်ရတယ် (${bankerScore} vs ${calcScore(p.hand)})</div>`);
    } else {
      results.push(`<div class="draw">🤝 ${p.name} နဲ့ ဒိုင် သရေကျတယ်</div>`);
    }
  });

  addLog(results.join(''));
  state.phase='done';
  endRound();
}

/* လူသားက ဒိုင်ဖြစ်ရင် အသုံးပြုမယ် (ရိုးရှင်းဗားရှင်း) */
function startBankerTurn(){
  $('bankerArea').classList.remove('hidden');
  addLog('သင်က ဒိုင်ပါ။ အခြားကစားသမားတွေ ဖဲဆွဲပြီးပါပြီ။ "ဒိုင်စစ်ဆေးမည်" ကို နှိပ်ပါ။');
}

$('checkBtn').onclick=()=>{
  const banker = state.players[state.bankerIndex];
  const others = state.players.filter(p=>p!==banker);
  others.forEach(p=>{ if(!hasNatural(p.hand) && calcScore(p.hand)<=5) p.hand.push(state.deck.pop()); });
  const results = others.map(p=>{
    const cmp = compareHands(p.hand, banker.hand);
    if(cmp>0) return `<div class="win">✅ ${p.name} က သင့်ကို အနိုင်ရတယ် (${calcScore(p.hand)} vs ${calcScore(banker.hand)})</div>`;
    if(cmp<0) return `<div class="lose">❌ သင် က ${p.name} ကို အနိုင်ရတယ်</div>`;
    return `<div class="draw">🤝 ${p.name} နဲ့ သရေ</div>`;
  });
  addLog(results.join(''));
  $('bankerArea').classList.add('hidden');
  endRound();
};

function endRound(){
  renderTable(false);
  $('nextBtn').classList.remove('hidden');
  state.bankerIndex = (state.bankerIndex+1)%state.players.length;
}

$('nextBtn').onclick=()=>newRound();

/* ============ ဖဲပြသခြင်း ============ */
function renderCard(card, hidden, playerIndex, cardIndex){
  if(hidden){
    return `<div class="card back" onclick="peekCard(${playerIndex},${cardIndex})">?</div>`;
  }
  const red = ['♥','♦'].includes(card.suit);
  return `<div class="card ${red?'red':''}"><span>${card.rank}</span><small>${card.suit}</small></div>`;
}

function renderTable(initial){
  const humanIdx = state.players.findIndex(p=>p.isHuman);
  const showAll = state.phase==='done' || !initial;
  $('table').innerHTML = state.players.map((p,i)=>{
    const isBanker = i===state.bankerIndex;
    const isMe = p.isHuman;
    const cards = p.hand.map((c,ci)=>{
      let hide = false;
      if(initial && isMe && !p.peeked[ci]) hide=true;
      if(initial && !isMe && !showAll) hide=true;
      if(!initial && !isMe && state.phase!=='done') hide=true;
      return renderCard(c, hide, i, ci);
    }).join('');
    const score = (isMe && p.peeked.some(x=>x)) || !initial || state.phase==='done' ? calcScore(p.hand) : '?';
    return `<div class="seat ${isBanker?'banker':''} ${isMe?'me':''}">
      <span class="name">${isMe?'🧑':'🤖'} ${p.name}${isBanker?' (ဒိုင်)':''}</span>
      ${cards}
      <span class="score">${score} မှတ်</span>
    </div>`;
  }).join('');
}

function addLog(msg, cls=''){
  state.log.push(`<div class="${cls}">${msg}</div>`);
  $('log').innerHTML = state.log.join('');
  $('log').scrollTop = $('log').scrollHeight;
}
