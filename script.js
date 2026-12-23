import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, deleteDoc, onSnapshot, collection } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

// ============================================================================
// 0. PASTE YOUR FIREBASE CONFIG KEYS HERE
// ============================================================================
const MY_FIREBASE_CONFIG = {
  apiKey: "AIzaSyCldKp2jJARkLGojexuUZGoARMt4-QrL20",
  authDomain: "copypoly-47ef9.firebaseapp.com",
  projectId: "copypoly-47ef9",
  storageBucket: "copypoly-47ef9.firebasestorage.app",
  messagingSenderId: "36147138911",
  appId: "1:36147138911:web:0c703611175d45559ea6ea",
  measurementId: "G-ZE6WF1L3DC"
};

// ============================================================================
// 1. CLASSIC 40-TILE MONOPOLY BOARD DEFINITION (SRI LANKA EDITION)
// ============================================================================
const GROUP_COLORS = {
  brown:     { hex: '#8B4513', label: 'Brown Group',      text: '#ffffff', size: 2 },
  lightblue: { hex: '#7ec8e3', label: 'Light Blue Group', text: '#111827', size: 3 },
  pink:      { hex: '#d93870', label: 'Pink Group',       text: '#ffffff', size: 3 },
  orange:    { hex: '#f7941d', label: 'Orange Group',     text: '#111827', size: 3 },
  red:       { hex: '#ed1b24', label: 'Red Group',        text: '#ffffff', size: 3 },
  yellow:    { hex: '#fef200', label: 'Yellow Group',     text: '#111827', size: 3 },
  green:     { hex: '#1fb25a', label: 'Green Group',      text: '#ffffff', size: 3 },
  darkblue:  { hex: '#0072bb', label: 'Dark Blue Group',  text: '#ffffff', size: 2 },
  transit:   { hex: '#334155', label: 'Railroads',        text: '#ffffff', size: 4 },
  utility:   { hex: '#64748b', label: 'Utilities',        text: '#ffffff', size: 2 }
};

const BOARD_TILES = [
  { id: 0,  name: 'GO',                      type: 'go',      price: 0,   icon: '🏁', sub: 'Collect $200' },
  { id: 1,  name: 'Padukka',                 type: 'prop',    group: 'brown',     price: 60,  houseCost: 50,  rent: [2, 10, 30, 90, 160, 250] },
  { id: 2,  name: 'Community Chest',         type: 'chest',   price: 0,   icon: '📦' },
  { id: 3,  name: 'Homagama',                type: 'prop',    group: 'brown',     price: 60,  houseCost: 50,  rent: [4, 20, 60, 180, 320, 450] },
  { id: 4,  name: 'Income Tax',              type: 'tax',     price: 200, icon: '💸', sub: 'Pay $200' },
  { id: 5,  name: 'Maradana Station',        type: 'transit', group: 'transit',   price: 200, icon: '🚂', rent: [25, 50, 100, 200] },
  { id: 6,  name: 'Piliyandala',             type: 'prop',    group: 'lightblue', price: 100, houseCost: 50,  rent: [6, 30, 90, 270, 400, 550] },
  { id: 7,  name: 'Chance',                  type: 'chance',  price: 0,   icon: '❓' },
  { id: 8,  name: 'Maharagama',              type: 'prop',    group: 'lightblue', price: 100, houseCost: 50,  rent: [6, 30, 90, 270, 400, 550] },
  { id: 9,  name: 'Kottawa',                 type: 'prop',    group: 'lightblue', price: 120, houseCost: 50,  rent: [8, 40, 100, 300, 450, 600] },
  { id: 10, name: 'Jail',                    type: 'jail',    price: 0,   icon: '⛓️', sub: 'Just Visiting / In Jail' },
  { id: 11, name: 'Moratuwa',                type: 'prop',    group: 'pink',      price: 140, houseCost: 100, rent: [10, 50, 150, 450, 625, 750] },
  { id: 12, name: 'Kelanitissa Power Plant', type: 'utility', group: 'utility',   price: 150, icon: '💡' },
  { id: 13, name: 'Dehiwala',                type: 'prop',    group: 'pink',      price: 140, houseCost: 100, rent: [10, 50, 150, 450, 625, 750] },
  { id: 14, name: 'Battaramulla',            type: 'prop',    group: 'pink',      price: 160, houseCost: 100, rent: [12, 60, 180, 500, 700, 900] },
  { id: 15, name: 'Colombo Fort Station',    type: 'transit', group: 'transit',   price: 200, icon: '🚂', rent: [25, 50, 100, 200] },
  { id: 16, name: 'Kohuwala',                type: 'prop',    group: 'orange',    price: 180, houseCost: 100, rent: [14, 70, 200, 550, 750, 950] },
  { id: 17, name: 'Community Chest',         type: 'chest',   price: 0,   icon: '📦' },
  { id: 18, name: 'Nugegoda',                type: 'prop',    group: 'orange',    price: 180, houseCost: 100, rent: [14, 70, 200, 550, 750, 950] },
  { id: 19, name: 'Rajagiriya',              type: 'prop',    group: 'orange',    price: 200, houseCost: 100, rent: [16, 80, 220, 600, 800, 1000] },
  { id: 20, name: 'Free Parking',            type: 'parking', price: 0,   icon: '🚗', sub: 'Free Parking' },
  { id: 21, name: 'Maradana',                type: 'prop',    group: 'red',       price: 220, houseCost: 150, rent: [18, 90, 250, 700, 875, 1050] },
  { id: 22, name: 'Chance',                  type: 'chance',  price: 0,   icon: '❓' },
  { id: 23, name: 'Borella',                 type: 'prop',    group: 'red',       price: 220, houseCost: 150, rent: [18, 90, 250, 700, 875, 1050] },
  { id: 24, name: 'Bambalapitiya',           type: 'prop',    group: 'red',       price: 240, houseCost: 150, rent: [20, 100, 300, 750, 925, 1100] },
  { id: 25, name: 'Bambalapitiya Station',   type: 'transit', group: 'transit',   price: 200, icon: '🚂', rent: [25, 50, 100, 200] },
  { id: 26, name: 'Kollupitiya',             type: 'prop',    group: 'yellow',    price: 260, houseCost: 150, rent: [22, 110, 330, 800, 975, 1150] },
  { id: 27, name: 'Havelock City',           type: 'prop',    group: 'yellow',    price: 260, houseCost: 150, rent: [22, 110, 330, 800, 975, 1150] },
  { id: 28, name: 'Ambatale Water Works',    type: 'utility', group: 'utility',   price: 150, icon: '🚰' },
  { id: 29, name: 'Colombo Fort',            type: 'prop',    group: 'yellow',    price: 280, houseCost: 150, rent: [24, 120, 360, 850, 1025, 1200] },
  { id: 30, name: 'Go To Jail',              type: 'gotojail',price: 0,   icon: '🚓', sub: 'Go To Jail' },
  { id: 31, name: 'Ward Place',              type: 'prop',    group: 'green',     price: 300, houseCost: 200, rent: [26, 130, 390, 900, 1100, 1275] },
  { id: 32, name: 'Rosmead Place',           type: 'prop',    group: 'green',     price: 300, houseCost: 200, rent: [26, 130, 390, 900, 1100, 1275] },
  { id: 33, name: 'Community Chest',         type: 'chest',   price: 0,   icon: '📦' },
  { id: 34, name: 'Cinnamon Gardens',        type: 'prop',    group: 'green',     price: 320, houseCost: 200, rent: [28, 150, 450, 1000, 1200, 1400] },
  { id: 35, name: 'Dehiwala Station',        type: 'transit', group: 'transit',   price: 200, icon: '🚂', rent: [25, 50, 100, 200] },
  { id: 36, name: 'Chance',                  type: 'chance',  price: 0,   icon: '❓' },
  { id: 37, name: 'Galle Face',              type: 'prop',    group: 'darkblue',  price: 350, houseCost: 200, rent: [35, 175, 500, 1100, 1300, 1500] },
  { id: 38, name: 'Luxury Tax',              type: 'tax',     price: 100, icon: '💍', sub: 'Pay $100' },
  { id: 39, name: 'Port City Marina',        type: 'prop',    group: 'darkblue',  price: 400, houseCost: 200, rent: [50, 200, 600, 1400, 1700, 2000] }
];

const PLAYER_TOKENS = [
  { id: 'boot',    name: 'Boot',    emoji: '🥾', color: '#ef4444' },
  { id: 'duck',    name: 'Duck',    emoji: '🦆', color: '#f59e0b' },
  { id: 'mug',     name: 'Mug',     emoji: '☕', color: '#10b981' },
  { id: 'cart',    name: 'Racecar', emoji: '🏎️', color: '#3b82f6' },
  { id: 'hat',     name: 'Top Hat', emoji: '🎩', color: '#a855f7' },
  { id: 'rocket',  name: 'Ship',    emoji: '🚢', color: '#ec4899' },
  { id: 'floppy',  name: 'Dog',     emoji: '🐕', color: '#06b6d4' },
  { id: 'cruiser', name: 'Cat',     emoji: '🐈', color: '#84cc16' }
];

const PLOT_TWIST_CARDS = [
  { title: 'Advance to GO', desc: 'Advance to GO (Collect $200).', action: 'move', target: 0 },
  { title: 'Walk to Port City Marina', desc: 'Advance directly to Port City Marina.', action: 'move', target: 39 },
  { title: 'Advance to Bambalapitiya', desc: 'Advance to Bambalapitiya. Collect $200 if you pass GO.', action: 'move', target: 24 },
  { title: 'Take a Trip to Maradana Station', desc: 'Advance to Maradana Station. Collect $200 if you pass GO.', action: 'move', target: 5 },
  { title: 'Advance to Moratuwa', desc: 'Advance to Moratuwa. Collect $200 if you pass GO.', action: 'move', target: 11 },
  { title: 'Bank Dividend', desc: 'Bank pays you a dividend of $50.', action: 'cash', amount: 50 },
  { title: 'Building Loan Matures', desc: 'Your building loan matures. Collect $150.', action: 'cash', amount: 150 },
  { title: 'Get Out of Jail Free', desc: 'Get Out of Jail Free. Keep this card or trade it!', action: 'jailcard' },
  { title: 'Go to Jail', desc: 'Go directly to Jail. Do not pass GO, do not collect $200.', action: 'gotojail' },
  { title: 'Chairman of the Board', desc: 'You have been elected Chairman! Pay each player $50.', action: 'payeach', amount: 50 },
  { title: 'General Property Repairs', desc: 'Make general repairs on all your properties: Pay $25 per House and $100 per Hotel.', action: 'repairs', house: 25, hotel: 100 },
  { title: 'Speeding Fine', desc: 'Pay a speeding fine of $15.', action: 'cash', amount: -15 },
  { title: 'Go Back 3 Spaces', desc: 'Move back 3 spaces!', action: 'moveback', steps: 3 }
];

const KARMA_VAULT_CARDS = [
  { title: 'Advance to GO', desc: 'Advance to GO (Collect $200).', action: 'move', target: 0 },
  { title: 'Bank Error in Your Favor', desc: 'Collect $200 from the bank!', action: 'cash', amount: 200 },
  { title: 'Doctor Fee', desc: 'Pay medical fee of $50.', action: 'cash', amount: -50 },
  { title: 'Sale of Stock', desc: 'From sale of stock, you get $50.', action: 'cash', amount: 50 },
  { title: 'Get Out of Jail Free', desc: 'Get Out of Jail Free. Keep or trade with other players!', action: 'jailcard' },
  { title: 'Go to Jail', desc: 'Go directly to Jail. Do not pass GO.', action: 'gotojail' },
  { title: 'It Is Your Birthday!', desc: 'Collect $20 from every active player!', action: 'collecteach', amount: 20 },
  { title: 'Income Tax Refund', desc: 'Collect $20 tax refund.', action: 'cash', amount: 20 },
  { title: 'Second Prize in Contest', desc: 'Collect $10 prize money.', action: 'cash', amount: 10 },
  { title: 'Inheritance', desc: 'You inherit $100.', action: 'cash', amount: 100 },
  { title: 'Consultancy Fee', desc: 'Receive $25 consultancy fee.', action: 'cash', amount: 25 },
  { title: 'Street Repairs', desc: 'Assessed for street repairs: $40 per House, $115 per Hotel.', action: 'repairs', house: 40, hotel: 115 }
];

// ============================================================================
// REAL MONOPOLY SHUFFLED DECK ENGINE & UNIQUE GET OUT OF JAIL FREE CARDS
// ============================================================================
const CHANCE_JAIL_CARD_INDEX = PLOT_TWIST_CARDS.findIndex(c => c.action === 'jailcard');
const CHEST_JAIL_CARD_INDEX = KARMA_VAULT_CARDS.findIndex(c => c.action === 'jailcard');

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function createShuffledDeck(length, excludeIndices = []) {
  const excluded = new Set(excludeIndices);
  const indices = [];
  for (let i = 0; i < length; i++) {
    if (!excluded.has(i)) indices.push(i);
  }
  return shuffleArray(indices);
}

function ensureDecksInitialized(room) {
  if (!room) return;
  const players = Array.isArray(room.players) ? room.players : [];

  // Reconcile each player's jailFreeDecks array with jailFreeCards count
  let chanceHeld = false;
  let chestHeld = false;

  players.forEach(p => {
    if (p.bankrupt) {
      p.jailFreeDecks = [];
      p.jailFreeCards = 0;
      return;
    }
    if (Array.isArray(p.jailFreeDecks)) {
      const cleaned = [];
      p.jailFreeDecks.forEach(src => {
        if (src === 'chance' && !chanceHeld) {
          chanceHeld = true;
          cleaned.push('chance');
        } else if (src === 'chest' && !chestHeld) {
          chestHeld = true;
          cleaned.push('chest');
        }
      });
      p.jailFreeDecks = cleaned;
    } else {
      p.jailFreeDecks = [];
    }
  });

  // Legacy upgrade: if an older room had jailFreeCards integer count without jailFreeDecks
  players.forEach(p => {
    if (p.bankrupt) return;
    const targetCount = Math.min(2, Math.max(0, p.jailFreeCards || 0));
    while (p.jailFreeDecks.length < targetCount) {
      if (!chanceHeld) {
        chanceHeld = true;
        p.jailFreeDecks.push('chance');
      } else if (!chestHeld) {
        chestHeld = true;
        p.jailFreeDecks.push('chest');
      } else {
        break;
      }
    }
    p.jailFreeCards = p.jailFreeDecks.length;
  });

  // Validate or initialize Chance deck (unique indices, no held jail card)
  const validChance = Array.isArray(room.chanceDeck) && room.chanceDeck.length > 0;
  if (!validChance) {
    room.chanceDeck = createShuffledDeck(
      PLOT_TWIST_CARDS.length,
      chanceHeld && CHANCE_JAIL_CARD_INDEX >= 0 ? [CHANCE_JAIL_CARD_INDEX] : []
    );
  } else {
    const seen = new Set();
    room.chanceDeck = room.chanceDeck.filter(idx => {
      if (typeof idx !== 'number' || idx < 0 || idx >= PLOT_TWIST_CARDS.length || seen.has(idx)) return false;
      if (chanceHeld && idx === CHANCE_JAIL_CARD_INDEX) return false;
      seen.add(idx);
      return true;
    });
    if (!chanceHeld && CHANCE_JAIL_CARD_INDEX >= 0 && !seen.has(CHANCE_JAIL_CARD_INDEX)) {
      room.chanceDeck.push(CHANCE_JAIL_CARD_INDEX);
    }
    if (room.chanceDeck.length === 0) {
      room.chanceDeck = createShuffledDeck(
        PLOT_TWIST_CARDS.length,
        chanceHeld && CHANCE_JAIL_CARD_INDEX >= 0 ? [CHANCE_JAIL_CARD_INDEX] : []
      );
    }
  }

  // Validate or initialize Community Chest deck (unique indices, no held jail card)
  const validChest = Array.isArray(room.chestDeck) && room.chestDeck.length > 0;
  if (!validChest) {
    room.chestDeck = createShuffledDeck(
      KARMA_VAULT_CARDS.length,
      chestHeld && CHEST_JAIL_CARD_INDEX >= 0 ? [CHEST_JAIL_CARD_INDEX] : []
    );
  } else {
    const seen = new Set();
    room.chestDeck = room.chestDeck.filter(idx => {
      if (typeof idx !== 'number' || idx < 0 || idx >= KARMA_VAULT_CARDS.length || seen.has(idx)) return false;
      if (chestHeld && idx === CHEST_JAIL_CARD_INDEX) return false;
      seen.add(idx);
      return true;
    });
    if (!chestHeld && CHEST_JAIL_CARD_INDEX >= 0 && !seen.has(CHEST_JAIL_CARD_INDEX)) {
      room.chestDeck.push(CHEST_JAIL_CARD_INDEX);
    }
    if (room.chestDeck.length === 0) {
      room.chestDeck = createShuffledDeck(
        KARMA_VAULT_CARDS.length,
        chestHeld && CHEST_JAIL_CARD_INDEX >= 0 ? [CHEST_JAIL_CARD_INDEX] : []
      );
    }
  }
}

function drawCardFromDeck(room, deckType) {
  ensureDecksInitialized(room);
  const isChance = deckType === 'chance';
  const deck = isChance ? room.chanceDeck : room.chestDeck;
  const cardsArr = isChance ? PLOT_TWIST_CARDS : KARMA_VAULT_CARDS;

  const cardIdx = deck.shift();
  const card = cardsArr[cardIdx];

  // Real Monopoly rule:
  // - Regular cards go back to the BOTTOM of the deck immediately.
  // - Get Out of Jail Free cards stay OUT of the deck until used or returned to the bank.
  if (card && card.action !== 'jailcard') {
    deck.push(cardIdx);
  }

  return { card, cardIdx, deckType };
}

function returnJailCardToDeckBottom(room, deckType) {
  ensureDecksInitialized(room);
  if (deckType === 'chance' && CHANCE_JAIL_CARD_INDEX >= 0) {
    if (!room.chanceDeck.includes(CHANCE_JAIL_CARD_INDEX)) {
      room.chanceDeck.push(CHANCE_JAIL_CARD_INDEX);
    }
  } else if (deckType === 'chest' && CHEST_JAIL_CARD_INDEX >= 0) {
    if (!room.chestDeck.includes(CHEST_JAIL_CARD_INDEX)) {
      room.chestDeck.push(CHEST_JAIL_CARD_INDEX);
    }
  }
}

// ============================================================================
// 2. SOUND SYNTHESIZER & TOASTS
// ============================================================================
let soundEnabled = true;
let audioCtx = null;

function playSfx(type) {
  if (!soundEnabled) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (type === 'dice') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(680, now + 0.09);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (type === 'cash' || type === 'buy' || type === 'trade') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.08);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (type === 'jail') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.linearRampToValueAtTime(130, now + 0.3);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.32);
      osc.start(now);
      osc.stop(now + 0.32);
    }
  } catch (e) {}
}

function showToast(msg, variant = 'emerald') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const colors = {
    emerald: 'bg-emerald-900 border-emerald-500 text-emerald-100',
    cyan:    'bg-sky-900 border-sky-500 text-sky-100',
    amber:   'bg-amber-900 border-amber-500 text-amber-100',
    rose:    'bg-red-900 border-red-500 text-red-100'
  };
  const el = document.createElement('div');
  el.className = `px-4 py-2.5 rounded-lg border shadow-lg text-xs font-semibold transition-all duration-300 ${colors[variant] || colors.emerald}`;
  el.innerHTML = msg;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    setTimeout(() => el.remove(), 300);
  }, 4000);
}

// ============================================================================
// 3. DATABASE CONNECTION, STATE & FLOATING PANEL HELPERS
// ============================================================================
const appId = typeof __app_id !== 'undefined' ? __app_id : 'copypoly-vibe-app';
let db = null;
let auth = null;
let currentUser = null;
let isCloudConnected = false;
let hasReceivedFirstSnapshot = false;
let dbDiagnosticMessage = "Checking database connection...";

let myAccount = null;
let registeredUsersMap = {};
let allRoomsMap = {};
let allInvitesMap = {};
let currentRoomId = null;
let selectedInspectTileId = 39;
let selectedPortfolioPlayerId = '__ALL__';
let authMode = 'register';
let isRollingAnim = false;
let globalAuctionInterval = null;

// Floating non-blocking panel states
let tradeHubMinimized = false;
let incomingTradeMinimized = false;
let auctionMinimized = false;
let lastTradeIdSeen = null;
let lastAuctionKeySeen = null;
let confirmBankruptcyArmed = false;

// Mobile layout states
let mobileActiveTab = 'board';
let mobileBoardZoomed = false;
let lastViewportIsDesktop = typeof window !== 'undefined' ? window.innerWidth >= 1280 : true;

function makePanelDraggable(panelEl) {
  if (!panelEl || panelEl.dataset.draggableBound === '1') return;
  const handle = panelEl.querySelector('.panel-drag-handle');
  if (!handle) return;
  panelEl.dataset.draggableBound = '1';

  let isDragging = false;
  let startX = 0, startY = 0;
  let origTx = 0, origTy = 0;

  const getCurrentTranslate = () => ({
    tx: parseFloat(panelEl.dataset.tx || '0') || 0,
    ty: parseFloat(panelEl.dataset.ty || '0') || 0
  });

  const applyTranslate = (tx, ty) => {
    panelEl.dataset.tx = String(tx);
    panelEl.dataset.ty = String(ty);
    panelEl.style.transform = `translate(${tx}px, ${ty}px)`;
  };

  handle.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, input, select, a')) return;
    isDragging = true;
    startX = e.clientX;
    startY = e.clientY;
    const cur = getCurrentTranslate();
    origTx = cur.tx;
    origTy = cur.ty;
    handle.setPointerCapture(e.pointerId);
  });

  handle.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    const maxX = Math.max(120, window.innerWidth * 0.45);
    const maxY = Math.max(120, window.innerHeight * 0.42);
    const nextTx = Math.max(-maxX, Math.min(maxX, origTx + dx));
    const nextTy = Math.max(-maxY, Math.min(maxY, origTy + dy));
    applyTranslate(nextTx, nextTy);
  });

  const endDrag = (e) => {
    if (!isDragging) return;
    isDragging = false;
    try { handle.releasePointerCapture(e.pointerId); } catch (_) {}
  };
  handle.addEventListener('pointerup', endDrag);
  handle.addEventListener('pointercancel', endDrag);
}

function resetPanelPosition(panelEl) {
  if (!panelEl) return;
  panelEl.dataset.tx = '0';
  panelEl.dataset.ty = '0';
  panelEl.style.transform = '';
}

function setTradeHubMinimized(min) {
  tradeHubMinimized = !!min;
  const panel = document.getElementById('panelTradeHub');
  const body = document.getElementById('tradeHubBodyWrapper');
  const btn = document.getElementById('btnMinimizeTradeHub');
  if (!panel || !body) return;
  if (tradeHubMinimized) {
    body.classList.add('hidden');
    panel.classList.add('minimized');
    resetPanelPosition(panel);
    if (btn) btn.innerHTML = '<i class="fa-solid fa-window-maximize text-xs"></i>';
  } else {
    body.classList.remove('hidden');
    panel.classList.remove('minimized');
    if (btn) btn.innerHTML = '<i class="fa-solid fa-window-minimize text-xs"></i>';
  }
}

function setIncomingTradeMinimized(min) {
  incomingTradeMinimized = !!min;
  const panel = document.getElementById('panelIncomingTrade');
  const body = document.getElementById('incomingTradeContent');
  const txt = document.getElementById('txtMinimizeIncomingTrade');
  const btn = document.getElementById('btnMinimizeIncomingTrade');
  if (!panel || !body) return;
  if (incomingTradeMinimized) {
    body.classList.add('hidden');
    panel.classList.add('minimized');
    resetPanelPosition(panel);
    if (txt) txt.textContent = 'Review';
    const ic = btn ? btn.querySelector('i') : null;
    if (ic) ic.className = 'fa-solid fa-window-maximize text-[11px]';
  } else {
    body.classList.remove('hidden');
    panel.classList.remove('minimized');
    if (txt) txt.textContent = 'Hide';
    const ic = btn ? btn.querySelector('i') : null;
    if (ic) ic.className = 'fa-solid fa-window-minimize text-[11px]';
  }
}

function setAuctionMinimized(min) {
  auctionMinimized = !!min;
  const panel = document.getElementById('panelAuction');
  const body = document.getElementById('auctionContent');
  const txt = document.getElementById('txtMinimizeAuction');
  const btn = document.getElementById('btnMinimizeAuction');
  if (!panel || !body) return;
  if (auctionMinimized) {
    body.classList.add('hidden');
    panel.classList.add('minimized');
    resetPanelPosition(panel);
    if (txt) txt.textContent = 'Bid';
    const ic = btn ? btn.querySelector('i') : null;
    if (ic) ic.className = 'fa-solid fa-window-maximize text-[11px]';
  } else {
    body.classList.remove('hidden');
    panel.classList.remove('minimized');
    if (txt) txt.textContent = 'Hide';
    const ic = btn ? btn.querySelector('i') : null;
    if (ic) ic.className = 'fa-solid fa-window-minimize text-[11px]';
  }
}

function canLocalUserControlPlayer(player, room = null) {
  if (!player) return false;
  if (!myAccount) return true;
  if (player.username === myAccount.username) return true;
  if (player.isSimulated) {
    return !room || !room.hostUsername || room.hostUsername === myAccount.username;
  }
  return false;
}

function colorGroupHasHouses(room, groupKey) {
  if (!groupKey) return false;
  return BOARD_TILES.some(t => t.group === groupKey && ((room.properties || {})[t.id]?.houses || 0) > 0);
}

function getPlayerLiquidatableValue(room, username) {
  let total = 0;
  BOARD_TILES.forEach(t => {
    const st = (room.properties || {})[t.id];
    if (!st || st.owner !== username) return;
    if ((st.houses || 0) > 0 && t.houseCost) {
      total += st.houses * Math.floor(t.houseCost / 2);
    }
    if (!st.mortgaged && t.price > 0) {
      total += Math.floor(t.price / 2);
    }
  });
  return total;
}

function updateDbIndicator(status, labelText, diagnosticDetail) {
  const dot = document.getElementById('dbStatusDot');
  const txt = document.getElementById('dbStatusText');
  dbDiagnosticMessage = diagnosticDetail || labelText;
  if (!dot || !txt) return;

  if (status === 'connected') {
    dot.className = 'w-2.5 h-2.5 rounded-full bg-emerald-400';
    txt.textContent = labelText || 'DB Connected';
    txt.className = 'text-emerald-400 font-bold';
  } else if (status === 'connecting') {
    dot.className = 'w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse';
    txt.textContent = labelText || 'Connecting...';
    txt.className = 'text-amber-300';
  } else {
    dot.className = 'w-2.5 h-2.5 rounded-full bg-red-500';
    txt.textContent = labelText || 'Local Mode';
    txt.className = 'text-red-300';
  }
}

async function safeCloudWrite(writePromise, contextLabel) {
  if (!isCloudConnected || !db) return;
  try {
    await writePromise;
  } catch (err) {
    console.error(`Firestore write error (${contextLabel}):`, err);
    updateDbIndicator('offline', 'DB Rules Error', `Firestore blocked saving (${err.code || err.message}).`);
    showToast(`Cloud sync warning: ${err.code || err.message}`, 'amber');
  }
}

function colUsers()    { return collection(db, 'artifacts', appId, 'public', 'data', 'copypoly_users'); }
function colProfiles() { return collection(db, 'artifacts', appId, 'public', 'data', 'copypoly_profiles'); }
function colRooms()    { return collection(db, 'artifacts', appId, 'public', 'data', 'copypoly_rooms'); }
function colInvites()  { return collection(db, 'artifacts', appId, 'public', 'data', 'copypoly_invites'); }

async function initDatabaseAndAuth() {
  updateDbIndicator('connecting', 'Connecting DB...', 'Initializing Firebase...');
  try {
    let firebaseConfig = MY_FIREBASE_CONFIG;
    if ((!firebaseConfig || firebaseConfig.apiKey === "YOUR_API_KEY") && typeof __firebase_config !== 'undefined' && __firebase_config) {
      firebaseConfig = JSON.parse(__firebase_config);
    }

    if (!firebaseConfig || !firebaseConfig.apiKey || firebaseConfig.apiKey === "YOUR_API_KEY") {
      currentUser = { uid: 'local-' + Math.random().toString(36).slice(2, 9) };
      isCloudConnected = false;
      updateDbIndicator('offline', 'Local Mode (No Keys)', 'Paste your real Firebase config keys into MY_FIREBASE_CONFIG.');
      return;
    }

    const app = initializeApp(firebaseConfig);
    db = getFirestore(app);
    currentUser = { uid: 'user-' + Math.random().toString(36).slice(2, 9) };
    isCloudConnected = true;

    setupRealtimeListeners(firebaseConfig.projectId);

    try {
      auth = getAuth(app);
      if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
        signInWithCustomToken(auth, __initial_auth_token).then((cred) => {
          if (cred && cred.user) currentUser = cred.user;
        }).catch(() => {});
      } else {
        signInAnonymously(auth).then((cred) => {
          if (cred && cred.user) currentUser = cred.user;
        }).catch(() => {});
      }
      onAuthStateChanged(auth, (u) => { if (u) currentUser = u; });
    } catch (e) {}

    setTimeout(() => {
      if (!hasReceivedFirstSnapshot && isCloudConnected) {
        updateDbIndicator('offline', 'Check Firestore Setup', 'Firebase initialized, but Firestore has not responded yet. Enable Test Mode!');
      }
    }, 5000);

  } catch (err) {
    console.error("Database connection error:", err);
    currentUser = { uid: 'local-' + Math.random().toString(36).slice(2, 9) };
    isCloudConnected = false;
    updateDbIndicator('offline', 'DB Error', `Connection error: ${err.message}`);
  }
}

function setupRealtimeListeners(projectId) {
  if (!isCloudConnected || !db) return;

  onSnapshot(colUsers(), (snap) => {
    hasReceivedFirstSnapshot = true;
    const nextMap = {};
    snap.forEach((d) => { nextMap[d.id] = d.data(); });
    registeredUsersMap = nextMap;
    renderRegisteredUsersDirectory();
    updateDbIndicator('connected', 'DB Connected', `Connected to Firebase project "${projectId || 'cloud'}"`);
  }, (err) => {
    console.error("Firestore users listener error:", err);
    updateDbIndicator('offline', 'DB Blocked / Rules', `Firestore Error: ${err.message}. Check Rules.`);
  });

  onSnapshot(colRooms(), (snap) => {
    hasReceivedFirstSnapshot = true;
    const nextRooms = {};
    snap.forEach((d) => {
      const data = d.data();
      if (data && data.id) {
        nextRooms[d.id] = normalizeRoomData(data);
      }
    });
    allRoomsMap = nextRooms;

    if (currentRoomId && !allRoomsMap[currentRoomId]) {
      currentRoomId = null;
      const badge = document.getElementById('navRoomBadge');
      if (badge) badge.classList.add('hidden');
      if (myAccount) {
        showViewSection('lobby');
        showToast('The room was deleted by the host.', 'amber');
      }
    }

    renderLobbyViews();
    renderIncomingInvites();
    if (currentRoomId && allRoomsMap[currentRoomId]) {
      syncActiveRoomUI(allRoomsMap[currentRoomId]);
    }
  }, (err) => console.error("Rooms listener error:", err));

  onSnapshot(colInvites(), (snap) => {
    const nextInvites = {};
    snap.forEach((d) => { nextInvites[d.id] = d.data(); });
    allInvitesMap = nextInvites;
    renderIncomingInvites();
  }, (err) => console.error("Invites listener error:", err));
}

function normalizeRoomData(raw) {
  const room = { ...raw };
  if (typeof room.playersJson === 'string') {
    try { room.players = JSON.parse(room.playersJson); } catch (e) { room.players = []; }
    delete room.playersJson;
  }
  if (typeof room.propertiesJson === 'string') {
    try { room.properties = JSON.parse(room.propertiesJson); } catch (e) { room.properties = {}; }
    delete room.propertiesJson;
  }
  if (typeof room.logsJson === 'string') {
    try { room.logs = JSON.parse(room.logsJson); } catch (e) { room.logs = []; }
    delete room.logsJson;
  }
  if (typeof room.activeTradeJson === 'string') {
    try { room.activeTrade = JSON.parse(room.activeTradeJson); } catch (e) { room.activeTrade = null; }
    delete room.activeTradeJson;
  }
  if (typeof room.activeAuctionJson === 'string') {
    try { room.activeAuction = JSON.parse(room.activeAuctionJson); } catch (e) { room.activeAuction = null; }
    delete room.activeAuctionJson;
  }
  if (typeof room.pendingDebtJson === 'string') {
    try { room.pendingDebt = JSON.parse(room.pendingDebtJson); } catch (e) { room.pendingDebt = null; }
    delete room.pendingDebtJson;
  }
  if (typeof room.activeEndVoteJson === 'string') {
    try { room.activeEndVote = JSON.parse(room.activeEndVoteJson); } catch (e) { room.activeEndVote = null; }
    delete room.activeEndVoteJson;
  }
  if (typeof room.orderRollsJson === 'string') {
    try { room.orderRolls = JSON.parse(room.orderRollsJson); } catch (e) { room.orderRolls = {}; }
    delete room.orderRollsJson;
  }
  if (typeof room.activeRollersJson === 'string') {
    try { room.activeRollers = JSON.parse(room.activeRollersJson); } catch (e) { room.activeRollers = []; }
    delete room.activeRollersJson;
  }
  if (typeof room.chanceDeckJson === 'string') {
    try { room.chanceDeck = JSON.parse(room.chanceDeckJson); } catch (e) { room.chanceDeck = null; }
    delete room.chanceDeckJson;
  }
  if (typeof room.chestDeckJson === 'string') {
    try { room.chestDeck = JSON.parse(room.chestDeckJson); } catch (e) { room.chestDeck = null; }
    delete room.chestDeckJson;
  }

  room.players = Array.isArray(room.players) ? room.players : [];
  room.properties = (room.properties && typeof room.properties === 'object') ? room.properties : {};
  room.logs = Array.isArray(room.logs) ? room.logs : [];
  room.endGameVotes = Array.isArray(room.endGameVotes) ? room.endGameVotes : [];
  room.orderRolls = room.orderRolls || {};
  room.activeRollers = Array.isArray(room.activeRollers) ? room.activeRollers : [];
  ensureDecksInitialized(room);
  return room;
}

async function saveRoomState(room) {
  const normalized = normalizeRoomData(room);
  allRoomsMap[normalized.id] = normalized;

  renderLobbyViews();
  if (currentRoomId === normalized.id) {
    syncActiveRoomUI(normalized);
  }

  if (isCloudConnected && db) {
    const payload = {
      id: normalized.id,
      title: normalized.title,
      code: normalized.code,
      hostUsername: normalized.hostUsername,
      status: normalized.status,
      startingCash: normalized.startingCash || 1500,
      turnIndex: normalized.turnIndex || 0,
      turnNumber: normalized.turnNumber || 1,
      turnPhase: normalized.turnPhase || 'PRE_ROLL',
      lastDice: normalized.lastDice || [1, 1],
      doublesCount: normalized.doublesCount || 0,
      lastCard: normalized.lastCard || null,
      winnerName: normalized.winnerName || null,
      updatedAt: Date.now(),
      playersJson: JSON.stringify(normalized.players || []),
      propertiesJson: JSON.stringify(normalized.properties || {}),
      logsJson: JSON.stringify((normalized.logs || []).slice(0, 60)),
      activeTradeJson: JSON.stringify(normalized.activeTrade || null),
      activeAuctionJson: JSON.stringify(normalized.activeAuction || null),
      pendingDebtJson: JSON.stringify(normalized.pendingDebt || null),
      activeEndVoteJson: JSON.stringify(normalized.activeEndVote || null),
      orderRollsJson: JSON.stringify(normalized.orderRolls || {}),
      activeRollersJson: JSON.stringify(normalized.activeRollers || []),
      chanceDeckJson: JSON.stringify(normalized.chanceDeck || []),
      chestDeckJson: JSON.stringify(normalized.chestDeck || [])
    };
    await safeCloudWrite(
      setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'copypoly_rooms', normalized.id), payload),
      'saveRoomState'
    );
  }
}

// ============================================================================
// 4. AUTHENTICATION LOGIC
// ============================================================================
function setAuthTab(mode) {
  authMode = mode;
  const tabReg = document.getElementById('tabAuthRegister');
  const tabLog = document.getElementById('tabAuthLogin');
  const fieldDisp = document.getElementById('fieldDisplayName');
  const btnSubmit = document.getElementById('btnAuthSubmit');
  if (!tabReg) return;

  if (mode === 'register') {
    tabReg.className = 'py-2 text-xs font-bold rounded-md bg-emerald-600 text-white transition';
    tabLog.className = 'py-2 text-xs font-bold rounded-md text-slate-400 hover:text-white transition';
    fieldDisp.classList.remove('hidden');
    btnSubmit.innerHTML = '<span>Create Account & Enter</span><i class="fa-solid fa-arrow-right ml-2"></i>';
  } else {
    tabLog.className = 'py-2 text-xs font-bold rounded-md bg-emerald-600 text-white transition';
    tabReg.className = 'py-2 text-xs font-bold rounded-md text-slate-400 hover:text-white transition';
    fieldDisp.classList.add('hidden');
    btnSubmit.innerHTML = '<span>Sign In to Lobby</span><i class="fa-solid fa-arrow-right ml-2"></i>';
  }
  document.getElementById('authErrorMsg').classList.add('hidden');
}

async function handleAuthSubmit(e) {
  e.preventDefault();
  const rawUsername = document.getElementById('inputAuthUsername').value.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
  const displayName = document.getElementById('inputAuthDisplayName').value.trim() || rawUsername;
  const pin = document.getElementById('inputAuthPin').value.trim();
  const errBox = document.getElementById('authErrorMsg');

  if (rawUsername.length < 3) {
    errBox.textContent = 'Username must be at least 3 characters.';
    errBox.classList.remove('hidden');
    return;
  }
  if (pin.length < 4) {
    errBox.textContent = 'Passcode must be at least 4 characters.';
    errBox.classList.remove('hidden');
    return;
  }

  errBox.classList.add('hidden');
  const existing = registeredUsersMap[rawUsername];

  if (authMode === 'register') {
    if (existing && existing.pin !== pin) {
      errBox.textContent = `@${rawUsername} is already taken. Switch to "Existing @username" to log in.`;
      errBox.classList.remove('hidden');
      return;
    }
    const uid = currentUser?.uid || ('u-' + Date.now());
    const userRecord = {
      uid: uid,
      username: rawUsername,
      displayName: displayName,
      pin: pin,
      createdAt: Date.now()
    };

    registeredUsersMap[rawUsername] = userRecord;
    myAccount = userRecord;

    playSfx('buy');
    showToast(`Signed in as @${rawUsername}`, 'emerald');
    enterAuthenticatedState();

    if (isCloudConnected && db) {
      safeCloudWrite(
        setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'copypoly_users', rawUsername), userRecord),
        'registerUser'
      );
    }
  } else {
    if (!existing) {
      errBox.textContent = `Account @${rawUsername} not found. Click "Create Account" first.`;
      errBox.classList.remove('hidden');
      return;
    }
    if (existing.pin !== pin) {
      errBox.textContent = `Incorrect passcode for @${rawUsername}.`;
      errBox.classList.remove('hidden');
      return;
    }
    myAccount = existing;
    playSfx('buy');
    showToast(`Welcome back, @${rawUsername}!`, 'cyan');
    enterAuthenticatedState();
  }
}

function showViewSection(viewName) {
  const vAuth = document.getElementById('viewAuth');
  const vLobby = document.getElementById('viewLobby');
  const vGame = document.getElementById('viewGame');
  if (!vAuth || !vLobby || !vGame) return;

  vAuth.classList.add('hidden');
  vAuth.classList.remove('flex');
  vLobby.classList.add('hidden');
  vLobby.classList.remove('grid');
  vGame.classList.add('hidden');
  vGame.classList.remove('grid');

  if (viewName === 'auth') {
    vAuth.classList.remove('hidden');
    vAuth.classList.add('flex');
  } else if (viewName === 'lobby') {
    vLobby.classList.remove('hidden');
    vLobby.classList.add('grid');
  } else if (viewName === 'game') {
    vGame.classList.remove('hidden');
    vGame.classList.add('grid');
  }
}

function enterAuthenticatedState() {
  const navUserBox = document.getElementById('navUserBox');
  if (navUserBox) {
    navUserBox.classList.remove('hidden');
    navUserBox.classList.add('flex');
  }

  const avatarEl = document.getElementById('navUserAvatar');
  if (avatarEl) {
    avatarEl.style.backgroundColor = '#10b98133';
    avatarEl.style.borderColor = '#10b981';
    avatarEl.textContent = (myAccount.displayName || myAccount.username).charAt(0).toUpperCase();
  }

  const nameDisp = document.getElementById('navUserDisplay');
  if (nameDisp) nameDisp.textContent = myAccount.displayName || myAccount.username;

  const userDisp = document.getElementById('navUsername');
  if (userDisp) userDisp.textContent = '@' + myAccount.username;

  if (currentRoomId && allRoomsMap[currentRoomId]) {
    syncActiveRoomUI(allRoomsMap[currentRoomId]);
  } else {
    showViewSection('lobby');
    renderLobbyViews();
    renderIncomingInvites();
    renderRegisteredUsersDirectory();
  }
}

// ============================================================================
// 5. ROOM CREATION, JOINING, & TOKEN PICKER MODAL
// ============================================================================
let activeTokenPickerCallback = null;

function openTokenPickerModal(takenTokenIds, callback) {
  activeTokenPickerCallback = callback;
  const grid = document.getElementById('gridRoomTokenPicker');
  const modal = document.getElementById('modalTokenPicker');
  if (!grid || !modal) return;

  grid.innerHTML = PLAYER_TOKENS.map(t => {
    const isTaken = takenTokenIds.includes(t.id);
    return `
      <button type="button" ${isTaken ? 'disabled' : ''} data-token="${t.id}"
        class="room-token-btn p-2 rounded-lg border flex flex-col items-center gap-1 transition ${
          isTaken
            ? 'bg-slate-900 border-slate-800 opacity-40 cursor-not-allowed grayscale'
            : 'bg-slate-700 border-slate-500 hover:border-emerald-400 hover:bg-slate-600 shadow-sm'
        }">
        <span class="w-8 h-8 rounded-full flex items-center justify-center text-lg" style="background:${t.color}30; border: 2px solid ${t.color}">
          ${t.emoji}
        </span>
        <span class="text-[11px] font-bold text-slate-200 truncate w-full text-center">${t.name}</span>
        ${isTaken ? '<span class="text-[9px] text-red-400 uppercase font-bold mt-0.5">Taken</span>' : ''}
      </button>
    `;
  }).join('');

  grid.querySelectorAll('.room-token-btn:not([disabled])').forEach((btn) => {
    btn.addEventListener('click', () => {
      modal.classList.add('hidden');
      if (activeTokenPickerCallback) activeTokenPickerCallback(btn.dataset.token);
    });
  });

  modal.classList.remove('hidden');
}

function createPlayerSeatObject(acc, startingCash, isSimulated = false, selectedTokenId = null) {
  const tok = PLAYER_TOKENS.find(t => t.id === selectedTokenId) || PLAYER_TOKENS[0];
  return {
    id: acc.username,
    username: acc.username,
    displayName: acc.displayName || acc.username,
    token: tok.id,
    emoji: tok.emoji,
    color: tok.color,
    money: startingCash,
    position: 0,
    inJail: false,
    jailTurns: 0,
    jailFreeCards: 0,
    jailFreeDecks: [],
    bankrupt: false,
    isSimulated: isSimulated
  };
}

async function handleCreateRoom(e) {
  e.preventDefault();
  if (!myAccount) return;

  const title = document.getElementById('inputRoomTitle').value.trim() || `${myAccount.displayName}'s Game`;
  const startingCash = parseInt(document.getElementById('selectStartingCash').value, 10) || 1500;

  openTokenPickerModal([], async (selectedTokenId) => {
    const roomId = 'room_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    const code = Math.random().toString(36).substring(2, 7).toUpperCase();

    const hostSeat = createPlayerSeatObject(myAccount, startingCash, false, selectedTokenId);

    const newRoom = {
      id: roomId,
      title,
      code,
      hostUsername: myAccount.username,
      status: 'waiting',
      startingCash,
      turnIndex: 0,
      turnNumber: 1,
      turnPhase: 'PRE_ROLL',
      lastDice: [6, 6],
      doublesCount: 0,
      lastCard: null,
      winnerName: null,
      players: [hostSeat],
      properties: {},
      logs: [
        { time: Date.now(), text: `Room "${title}" created by @${myAccount.username}.` }
      ],
      activeTrade: null,
      activeAuction: null,
      pendingDebt: null,
      activeEndVote: null,
      endGameVotes: [],
      orderRolls: {},
      activeRollers: [],
      chanceDeck: createShuffledDeck(PLOT_TWIST_CARDS.length),
      chestDeck: createShuffledDeck(KARMA_VAULT_CARDS.length)
    };

    currentRoomId = roomId;
    document.getElementById('inputRoomTitle').value = '';
    playSfx('buy');
    showToast(`Room "${title}" created!`, 'emerald');
    await saveRoomState(newRoom);
  });
}

async function deleteRoomById(roomId) {
  if (!myAccount) return;
  const room = allRoomsMap[roomId];
  if (!room) return;

  if (room.hostUsername !== myAccount.username) {
    showToast('Only the room creator (@' + room.hostUsername + ') can delete this room.', 'rose');
    return;
  }

  delete allRoomsMap[roomId];
  if (currentRoomId === roomId) {
    currentRoomId = null;
    const badge = document.getElementById('navRoomBadge');
    if (badge) badge.classList.add('hidden');
    showViewSection('lobby');
  }

  renderLobbyViews();
  showToast(`Room "${room.title}" deleted.`, 'amber');

  if (isCloudConnected && db) {
    await safeCloudWrite(
      deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'copypoly_rooms', roomId)),
      'deleteRoom'
    );
    Object.values(allInvitesMap).forEach((inv) => {
      if (inv.roomId === roomId) {
        delete allInvitesMap[inv.id];
        safeCloudWrite(
          deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'copypoly_invites', inv.id)),
          'deleteRoomInvite'
        );
      }
    });
  }
}

async function sendUsernameInvite(targetUsernameRaw) {
  if (!currentRoomId || !allRoomsMap[currentRoomId] || !myAccount) return;
  const room = allRoomsMap[currentRoomId];
  const cleanUser = targetUsernameRaw.trim().toLowerCase().replace(/^@/, '');
  const feedback = document.getElementById('inviteStatusFeedback');

  if (!cleanUser) return;
  if (room.players.length >= 8) {
    showToast('Room is full (8/8 players).', 'rose');
    return;
  }
  if (room.players.some(p => p.username === cleanUser)) {
    showToast(`@${cleanUser} is already in this room.`, 'amber');
    return;
  }

  const inviteId = `inv_${room.id}_${cleanUser}`;
  const inviteObj = {
    id: inviteId,
    roomId: room.id,
    roomTitle: room.title,
    roomCode: room.code,
    fromUsername: myAccount.username,
    toUsername: cleanUser,
    createdAt: Date.now()
  };

  allInvitesMap[inviteId] = inviteObj;
  if (feedback) {
    feedback.textContent = `Invite sent to @${cleanUser}!`;
    feedback.className = 'text-xs mt-2 text-emerald-400 font-semibold';
    feedback.classList.remove('hidden');
  }
  playSfx('cash');
  showToast(`Invite sent to @${cleanUser}`, 'emerald');

  if (isCloudConnected && db) {
    await safeCloudWrite(
      setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'copypoly_invites', inviteId), inviteObj),
      'sendInvite'
    );
  }
}

async function addHotseatSimulatedPlayer() {
  if (!currentRoomId || !allRoomsMap[currentRoomId]) return;
  const room = allRoomsMap[currentRoomId];
  if (!room.players) room.players = [];

  if (room.players.length >= 8) {
    showToast('Maximum of 8 players reached!', 'rose');
    return;
  }

  const botNames = [
    { username: 'player_2', displayName: 'Player 2' },
    { username: 'player_3', displayName: 'Player 3' },
    { username: 'player_4', displayName: 'Player 4' },
    { username: 'player_5', displayName: 'Player 5' },
    { username: 'player_6', displayName: 'Player 6' },
    { username: 'player_7', displayName: 'Player 7' },
    { username: 'player_8', displayName: 'Player 8' }
  ];

  const usedIds = new Set(room.players.map(p => p.username));
  const pick = botNames.find(b => !usedIds.has(b.username)) || {
    username: 'guest_' + (room.players.length + 1),
    displayName: 'Guest ' + (room.players.length + 1)
  };

  const takenTokens = room.players.map(p => p.token);
  const availableToken = PLAYER_TOKENS.find(t => !takenTokens.includes(t.id));

  const seatIdx = room.players.length;
  const newSeat = createPlayerSeatObject(pick, room.startingCash || 1500, true, availableToken ? availableToken.id : null);
  room.players.push(newSeat);

  if (!room.logs) room.logs = [];
  room.logs.unshift({
    time: Date.now(),
    text: `Seat #${seatIdx + 1} joined: @${newSeat.username}.`
  });

  playSfx('buy');
  await saveRoomState(room);
}

async function joinRoomById(roomId) {
  if (!myAccount) return;

  const room = allRoomsMap[roomId];
  if (!room) {
    showToast('This room no longer exists.', 'rose');
    return;
  }
  if (!room.players) room.players = [];

  const alreadyIn = room.players.some(p => p.username === myAccount.username);
  if (alreadyIn) {
    currentRoomId = roomId;
    syncActiveRoomUI(room);
    return;
  }

  if (room.players.length >= 8) {
    showToast('This room is full (8/8 players)!', 'rose');
    return;
  }

  const takenTokens = room.players.map(p => p.token);

  openTokenPickerModal(takenTokens, async (selectedTokenId) => {
    const newSeat = createPlayerSeatObject(myAccount, room.startingCash || 1500, false, selectedTokenId);
    room.players.push(newSeat);

    if (!room.logs) room.logs = [];
    room.logs.unshift({
      time: Date.now(),
      text: `@${myAccount.username} joined the room (${room.players.length}/8).`
    });

    const invId = `inv_${roomId}_${myAccount.username}`;
    if (allInvitesMap[invId]) {
      delete allInvitesMap[invId];
      renderIncomingInvites();
      if (isCloudConnected && db) {
        safeCloudWrite(
          deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'copypoly_invites', invId)),
          'deleteInvite'
        );
      }
    }

    currentRoomId = roomId;
    playSfx('buy');
    showToast(`Joined room "${room.title}"!`, 'emerald');
    await saveRoomState(room);
    syncActiveRoomUI(room);
  });
}

async function startRoomBoardGame() {
  if (!currentRoomId || !allRoomsMap[currentRoomId]) return;
  const room = allRoomsMap[currentRoomId];

  if (!room.players || room.players.length < 2) {
    showToast('Add at least 2 players to start the game.', 'amber');
    return;
  }

  room.status = 'rolling_order';
  room.activeRollers = room.players.map(p => p.username);
  room.orderRolls = {};
  room.endGameVotes = [];
  room.activeEndVote = null;
  room.chanceDeck = createShuffledDeck(PLOT_TWIST_CARDS.length);
  room.chestDeck = createShuffledDeck(KARMA_VAULT_CARDS.length);

  if (!room.logs) room.logs = [];
  room.logs.unshift({
    time: Date.now(),
    text: `Rolling for initiative! Everyone roll your dice to see who goes first.`
  });

  playSfx('trade');
  await saveRoomState(room);
}

// ============================================================================
// LOBBY RENDERING FUNCTIONS
// ============================================================================
function renderRegisteredUsersDirectory() {
  const container = document.getElementById('listRegisteredUsers');
  if (!container) return;
  const users = Object.values(registeredUsersMap);

  const countBadge = document.getElementById('badgeUserCount');
  if (countBadge) countBadge.textContent = `${users.length} users`;

  if (users.length === 0) {
    container.innerHTML = `<span class="text-xs text-slate-400">No players registered yet.</span>`;
    return;
  }

  container.innerHTML = users.map(u => {
    const isMe = myAccount && u.username === myAccount.username;
    return `
      <button type="button" data-username="${u.username}"
        class="dir-user-chip text-xs px-2.5 py-1 rounded-md border transition flex items-center gap-1 ${
          isMe
            ? 'bg-emerald-600/20 border-emerald-500/40 text-emerald-300 font-semibold'
            : 'bg-slate-900 hover:bg-slate-700 border-slate-700 text-slate-200'
        }">
        <span>@${u.username}</span>
        ${isMe ? '<span class="text-[10px] text-emerald-400">(You)</span>' : ''}
      </button>
    `;
  }).join('');

  container.querySelectorAll('.dir-user-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.username;
      if (myAccount && target === myAccount.username) return;
      const input = document.getElementById('inputInviteUsername');
      if (input) input.value = target;
      if (currentRoomId) {
        sendUsernameInvite(target);
      } else {
        showToast(`Create a room first to invite @${target}.`, 'cyan');
      }
    });
  });
}

function renderIncomingInvites() {
  const container = document.getElementById('listIncomingInvites');
  if (!container || !myAccount) return;

  const myInvites = Object.values(allInvitesMap).filter(
    inv => inv.toUsername === myAccount.username && allRoomsMap[inv.roomId]
  );

  const invBadge = document.getElementById('badgeInviteCount');
  if (invBadge) invBadge.textContent = String(myInvites.length);

  if (myInvites.length === 0) {
    container.innerHTML = `
      <div class="text-xs text-slate-400 bg-slate-900 border border-slate-700 rounded-lg p-3 text-center">
        No pending invites for @${myAccount.username}.
      </div>
    `;
    return;
  }

  container.innerHTML = myInvites.map(inv => `
    <div class="p-3 rounded-lg bg-slate-900 border border-emerald-500/40 flex items-center justify-between gap-2">
      <div>
        <div class="text-xs font-bold text-white">${inv.roomTitle}</div>
        <div class="text-[11px] text-slate-300">Invited by @${inv.fromUsername}</div>
      </div>
      <button data-room="${inv.roomId}" class="btn-accept-invite px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition">
        Accept & Join
      </button>
    </div>
  `).join('');

  container.querySelectorAll('.btn-accept-invite').forEach(btn => {
    btn.addEventListener('click', () => joinRoomById(btn.dataset.room));
  });
}

function renderLobbyViews() {
  const listEl = document.getElementById('listPublicRooms');
  if (!listEl) return;
  const rooms = Object.values(allRoomsMap).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

  if (rooms.length === 0) {
    listEl.innerHTML = `
      <div class="text-center py-8 bg-slate-900 border border-slate-700 rounded-lg">
        <div class="text-sm font-semibold text-slate-300">No active rooms yet</div>
        <div class="text-xs text-slate-400 mt-1">Create a new room on the left to start playing.</div>
      </div>
    `;
  } else {
    listEl.innerHTML = rooms.map(r => {
      const isMember = myAccount && (r.players || []).some(p => p.username === myAccount.username);
      const isHost = myAccount && r.hostUsername === myAccount.username;
      const statusBadge = r.status === 'waiting'
        ? `<span class="text-[10px] px-2 py-0.5 rounded bg-emerald-600/20 text-emerald-300 border border-emerald-500/30 font-semibold">Waiting</span>`
        : r.status === 'finished'
        ? `<span class="text-[10px] px-2 py-0.5 rounded bg-slate-600/30 text-slate-300 border border-slate-500/30 font-semibold">Finished</span>`
        : `<span class="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 font-semibold">Turn #${r.turnNumber || 1}</span>`;

      return `
        <div class="p-3.5 rounded-lg bg-slate-900 border border-slate-700 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div class="flex items-center gap-2">
              <span class="font-bold text-sm text-white">${r.title}</span>
              ${statusBadge}
              <span class="text-xs text-slate-400">#${r.code}</span>
            </div>
            <div class="text-xs text-slate-400 mt-1">
              Host: <strong class="text-slate-200">@${r.hostUsername}</strong> • Players: <strong class="text-white">${(r.players || []).length}/8</strong>
            </div>
            <div class="flex flex-wrap gap-1 mt-1.5">
              ${(r.players || []).map(p => `<span class="text-[10px] px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300">${p.emoji || ''} @${p.username}</span>`).join('')}
            </div>
          </div>
          <div class="flex items-center gap-2">
            <button data-room="${r.id}" class="btn-join-room px-4 py-2 rounded-lg font-bold text-xs bg-emerald-600 hover:bg-emerald-500 text-white transition">
              ${isMember ? 'Open Room' : 'Join Room'}
            </button>
            ${isHost ? `
              <button data-delete-room="${r.id}" class="btn-delete-room px-3 py-2 rounded-lg font-bold text-xs bg-red-600/20 hover:bg-red-600/35 text-red-300 border border-red-500/40 transition" title="Delete this room">
                <i class="fa-solid fa-trash"></i> Delete
              </button>
            ` : ''}
          </div>
        </div>
      `;
    }).join('');

    listEl.querySelectorAll('.btn-join-room').forEach(btn => {
      btn.addEventListener('click', () => joinRoomById(btn.dataset.room));
    });

    listEl.querySelectorAll('.btn-delete-room').forEach(btn => {
      btn.addEventListener('click', () => deleteRoomById(btn.dataset.deleteRoom));
    });
  }

  const stagingPanel = document.getElementById('panelRoomStaging');
  if (currentRoomId && allRoomsMap[currentRoomId] && allRoomsMap[currentRoomId].status === 'waiting') {
    const room = allRoomsMap[currentRoomId];
    const isHost = myAccount && room.hostUsername === myAccount.username;
    stagingPanel.classList.remove('hidden');

    const titleEl = document.getElementById('stagingRoomTitle');
    if (titleEl) titleEl.textContent = room.title;

    const codeEl = document.getElementById('stagingRoomCode');
    if (codeEl) codeEl.textContent = `ROOM CODE: ${room.code}`;

    const seatCounterEl = document.getElementById('stagingSeatCounter');
    if (seatCounterEl) {
      seatCounterEl.innerHTML = `
        <span>${(room.players || []).length} / 8 Players</span>
        ${isHost ? `<button id="btnDeleteStagingRoom" type="button" class="ml-3 px-2.5 py-1 rounded bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition"><i class="fa-solid fa-trash mr-1"></i>Delete Room</button>` : ''}
      `;
    }
    const btnDelStage = document.getElementById('btnDeleteStagingRoom');
    if (btnDelStage) {
      btnDelStage.onclick = () => deleteRoomById(room.id);
    }

    const slotsHtml = [];
    for (let i = 0; i < 8; i++) {
      const p = (room.players || [])[i];
      if (p) {
        slotsHtml.push(`
          <div class="p-2.5 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-between">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-full flex items-center justify-center text-base" style="background:${p.color || '#fff'}30; border:2px solid ${p.color || '#fff'}">
                ${p.emoji || ''}
              </div>
              <div>
                <div class="text-xs font-bold text-white">${p.displayName || p.username}</div>
                <div class="text-[11px] text-emerald-400">@${p.username}</div>
              </div>
            </div>
            <span class="text-xs font-semibold text-slate-300">$${p.money}</span>
          </div>
        `);
      } else {
        slotsHtml.push(`
          <div class="p-2.5 rounded-lg bg-slate-900/40 border border-dashed border-slate-700 flex items-center justify-between text-slate-400">
            <span class="text-xs">Seat #${i + 1} — Open</span>
          </div>
        `);
      }
    }
    const gridStg = document.getElementById('gridStagingPlayers');
    if (gridStg) gridStg.innerHTML = slotsHtml.join('');
  } else if (stagingPanel) {
    stagingPanel.classList.add('hidden');
  }
}

function syncActiveRoomUI(room) {
  const navBadge = document.getElementById('navRoomBadge');
  if (navBadge) {
    navBadge.classList.remove('hidden');
    navBadge.classList.add('flex');
  }

  const nameEl = document.getElementById('navRoomName');
  if (nameEl) nameEl.textContent = room.title;

  const codeEl = document.getElementById('navRoomCode');
  if (codeEl) codeEl.textContent = `#${room.code}`;

  if (room.status === 'waiting') {
    showViewSection('lobby');
    renderLobbyViews();
  } else {
    showViewSection('game');
    renderFullBoardGame(room);
  }
}

// ============================================================================
// 6. CLASSIC 11x11 MONOPOLY BOARD RENDERER & COMMAND HUB
// ============================================================================
function getGridPositionForTile(tileId) {
  if (tileId >= 0 && tileId <= 10) return { row: 11, col: 11 - tileId };
  if (tileId >= 11 && tileId <= 20) return { row: 11 - (tileId - 10), col: 1 };
  if (tileId >= 21 && tileId <= 30) return { row: 1, col: 1 + (tileId - 20) };
  return { row: 1 + (tileId - 30), col: 11 };
}

function renderFullBoardGame(room) {
  renderMobilePlayerStrip(room);
  renderPlayerRoster(room);
  renderMonopolyGrid(room);
  renderMobileSelectedTileBar(room);
  renderMobileActionHub(room);
  renderDeedInspector(room, selectedInspectTileId);
  renderPortfolioSidebar(room);
  renderActivityLog(room);
  syncTradeAndAuctionModals(room);
  refreshOpenTradeHubIfVisible(room);
  syncEndGameVoteModal(room);
  syncResignModal(room);
  syncOrderRollModal(room);
  applyMobileTabLayout();
}

function isDesktopViewport() {
  return window.innerWidth >= 1280;
}

function setMobileActiveTab(tabName) {
  mobileActiveTab = tabName;
  applyMobileTabLayout();
  if (!isDesktopViewport()) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function applyMobileTabLayout() {
  const colLeft = document.getElementById('gameColLeft');
  const colBoard = document.getElementById('gameColBoard');
  const colRight = document.getElementById('gameColRight');
  const deedWrap = document.getElementById('deedInspectorWrapper');
  const logWrap = document.getElementById('gameLogWrapper');
  if (!colLeft || !colBoard || !colRight) return;

  if (isDesktopViewport()) {
    colLeft.classList.remove('hidden');
    colBoard.classList.remove('hidden');
    colRight.classList.remove('hidden');
    if (deedWrap) deedWrap.classList.remove('hidden');
    if (logWrap) logWrap.classList.remove('hidden');
    return;
  }

  colLeft.classList.toggle('hidden', mobileActiveTab !== 'players');
  colBoard.classList.toggle('hidden', mobileActiveTab !== 'board');
  colRight.classList.toggle('hidden', mobileActiveTab !== 'deed' && mobileActiveTab !== 'log');
  if (deedWrap) deedWrap.classList.toggle('hidden', mobileActiveTab !== 'deed');
  if (logWrap) logWrap.classList.toggle('hidden', mobileActiveTab !== 'log');

  document.querySelectorAll('.mobile-tab-btn').forEach(btn => {
    const active = btn.dataset.mobileTab === mobileActiveTab;
    btn.className = `mobile-tab-btn flex flex-col items-center justify-center py-1 rounded-lg transition relative ${
      active
        ? 'text-emerald-400 bg-slate-800 font-bold'
        : 'text-slate-400 hover:text-white font-semibold'
    }`;
  });
}

function scrollZoomedBoardToTile(tileId) {
  const vp = document.getElementById('boardViewport');
  const tileEl = document.querySelector(`.board-tile[data-tile-id="${tileId}"]`);
  if (!vp || !tileEl || !mobileBoardZoomed) return;
  const targetLeft = Math.max(0, tileEl.offsetLeft - vp.clientWidth / 2 + tileEl.offsetWidth / 2);
  const targetTop = Math.max(0, tileEl.offsetTop - vp.clientHeight / 2 + tileEl.offsetHeight / 2);
  vp.scrollTo({ left: targetLeft, top: targetTop, behavior: 'smooth' });
}

function toggleMobileBoardZoom(room) {
  mobileBoardZoomed = !mobileBoardZoomed;
  const vp = document.getElementById('boardViewport');
  const txt = document.getElementById('txtMobileBoardZoom');
  const btn = document.getElementById('btnMobileBoardZoom');
  if (vp) vp.classList.toggle('zoomed', mobileBoardZoomed);
  if (txt) txt.textContent = mobileBoardZoomed ? 'Fit Board' : 'Zoom 1.6x';
  if (btn) {
    const ic = btn.querySelector('i');
    if (ic) ic.className = mobileBoardZoomed ? 'fa-solid fa-compress text-amber-400' : 'fa-solid fa-magnifying-glass-plus text-emerald-400';
  }
  if (mobileBoardZoomed && room) {
    const activePlayer = (room.players || [])[room.turnIndex || 0];
    setTimeout(() => scrollZoomedBoardToTile(activePlayer ? activePlayer.position : selectedInspectTileId), 50);
  }
}

function renderMobilePlayerStrip(room) {
  const strip = document.getElementById('mobilePlayerStrip');
  if (!strip) return;
  const activePlayer = (room.players || [])[room.turnIndex || 0] || {};

  strip.innerHTML = (room.players || []).map(p => {
    const isTurn = activePlayer.username === p.username && !p.bankrupt;
    const isDebtor = room.pendingDebt && room.pendingDebt.debtor === p.username;
    const propCount = Object.values(room.properties || {}).filter(st => st.owner === p.username).length;

    return `
      <button type="button" data-strip-player="${p.username}"
        class="btn-strip-player shrink-0 px-2.5 py-1.5 rounded-xl border flex items-center gap-2 transition ${
          p.bankrupt
            ? 'bg-slate-900/40 border-slate-800 opacity-45'
            : isDebtor
            ? 'bg-red-950/70 border-red-500 shadow'
            : isTurn
            ? 'bg-slate-700 border-emerald-400 shadow'
            : 'bg-slate-800 border-slate-700'
        }">
        <span class="w-6 h-6 rounded-full flex items-center justify-center text-xs shrink-0"
          style="background:${p.color || '#fff'}30; border:2px solid ${p.color || '#fff'}">
          ${p.emoji || '👤'}
        </span>
        <div class="text-left leading-tight">
          <div class="text-[11px] font-bold text-white flex items-center gap-1">
            <span>@${p.username}</span>
            ${p.inJail ? '<span class="text-[9px] text-red-400">⛓️</span>' : ''}
            ${(p.jailFreeCards || 0) > 0 ? `<span class="text-[9px] text-sky-300">🎫${p.jailFreeCards}</span>` : ''}
          </div>
          <div class="text-[10px] font-bold ${(p.money || 0) < 100 ? 'text-red-400' : 'text-emerald-400'}">
            $${p.money || 0} <span class="text-slate-400 font-normal">• ${propCount}</span>
          </div>
        </div>
      </button>
    `;
  }).join('');

  strip.querySelectorAll('.btn-strip-player').forEach(btn => {
    btn.addEventListener('click', () => {
      const latestRoom = allRoomsMap[currentRoomId] || room;
      selectedPortfolioPlayerId = btn.dataset.stripPlayer;
      renderPlayerRoster(latestRoom);
      renderPortfolioSidebar(latestRoom);
      setMobileActiveTab('players');
    });
  });
}

function renderMobileSelectedTileBar(room) {
  const bar = document.getElementById('mobileSelectedTileBar');
  if (!bar) return;
  const tile = BOARD_TILES[selectedInspectTileId] || BOARD_TILES[0];
  const st = (room.properties || {})[tile.id] || null;
  const owner = st && st.owner ? (room.players || []).find(p => p.username === st.owner) : null;
  const grp = tile.group ? GROUP_COLORS[tile.group] : null;

  let statusText = tile.sub || 'Board Space';
  if (tile.price > 0) {
    if (!owner) {
      statusText = `Unowned • $${tile.price}`;
    } else {
      const bldg = st.mortgaged
        ? 'MORTGAGED'
        : (st.houses === 5 ? '🏨 Hotel' : st.houses > 0 ? `🏠×${st.houses}` : 'Unimproved');
      statusText = `${owner.emoji || ''} @${owner.username} • ${bldg}`;
    }
  }

  bar.innerHTML = `
    <div class="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 flex items-center justify-between gap-2 shadow">
      <div class="flex items-center gap-2 min-w-0">
        <span class="w-3.5 h-7 rounded-sm border border-black/40 shrink-0" style="background:${grp ? grp.hex : '#475569'}"></span>
        <div class="min-w-0">
          <div class="text-xs font-bold text-white truncate">${tile.icon ? tile.icon + ' ' : ''}${tile.name}</div>
          <div class="text-[11px] text-slate-300 truncate">${statusText}</div>
        </div>
      </div>
      <button id="btnMobileOpenDeed" type="button" class="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-bold text-emerald-300 shrink-0 transition">
        View Deed <i class="fa-solid fa-chevron-right ml-1 text-[10px]"></i>
      </button>
    </div>
  `;

  const btn = document.getElementById('btnMobileOpenDeed');
  if (btn) btn.addEventListener('click', () => setMobileActiveTab('deed'));
}

function renderMonopolyGrid(room) {
  const boardEl = document.getElementById('monopolyBoardGrid');
  if (!boardEl) return;
  const propsState = room.properties || {};
  const activePlayer = (room.players || [])[room.turnIndex || 0] || {};

  const tilesHtml = BOARD_TILES.map((tile) => {
    const pos = getGridPositionForTile(tile.id);
    const propData = propsState[tile.id] || null;
    const owner = propData && propData.owner
      ? (room.players || []).find(p => p.username === propData.owner)
      : null;
    const houses = propData ? (propData.houses || 0) : 0;
    const isMortgaged = propData && propData.mortgaged;

    const standingPlayers = (room.players || []).filter(p => !p.bankrupt && p.position === tile.id);

    let headerBarHtml = '';
    if (tile.group && GROUP_COLORS[tile.group]) {
      const grp = GROUP_COLORS[tile.group];
      let pipsHtml = '';
      if (houses > 0 && houses < 5) {
        pipsHtml = Array(houses).fill('<span class="w-2.5 h-2.5 rounded-sm bg-green-600 border border-black shadow-sm"></span>').join('');
      } else if (houses === 5) {
        pipsHtml = '<span class="w-3.5 h-2.5 rounded-sm bg-red-600 border border-black shadow-sm"></span>';
      }
      headerBarHtml = `
        <div class="color-bar" style="background-color: ${grp.hex}">
          ${pipsHtml}
        </div>
      `;
    }

    const ownerStripHtml = owner
      ? `<div class="w-full h-2 border-t border-black/40" style="background-color: ${owner.color || '#fff'}" title="Owned by @${owner.username}"></div>`
      : '';

    const isSelected = selectedInspectTileId === tile.id;

    return `
      <div data-tile-id="${tile.id}"
        style="grid-row: ${pos.row}; grid-column: ${pos.col};"
        class="board-tile ${isMortgaged ? 'mortgaged' : ''} ${isSelected ? 'ring-2 ring-blue-600 z-10' : ''}">
        ${headerBarHtml}
        <div class="flex-1 flex flex-col items-center justify-center px-0.5">
          ${tile.icon ? `<div class="text-xs leading-none mb-0.5">${tile.icon}</div>` : ''}
          <div class="tile-name">${tile.name}</div>
          ${tile.price > 0 ? `<div class="tile-price">${isMortgaged ? 'MORTGAGED' : '$' + tile.price}</div>` : ''}
        </div>
        <div class="tile-tokens">
          ${standingPlayers.map(p => `
            <div class="player-token-pin ${activePlayer && activePlayer.username === p.username ? 'active-turn' : ''}"
              style="background-color: ${p.color || '#fff'}"
              title="@${p.username} ($${p.money})">
              ${p.emoji || '👤'}
            </div>
          `).join('')}
        </div>
        ${ownerStripHtml}
      </div>
    `;
  }).join('');

  const centerHtml = buildCenterCommandHubHtml(room);
  boardEl.innerHTML = tilesHtml + centerHtml;

  boardEl.querySelectorAll('.board-tile').forEach(el => {
    el.addEventListener('click', () => {
      const latestRoom = allRoomsMap[currentRoomId] || room;
      const clickedId = parseInt(el.dataset.tileId, 10);
      const alreadySelected = selectedInspectTileId === clickedId;
      selectedInspectTileId = clickedId;
      renderMonopolyGrid(latestRoom);
      renderMobileSelectedTileBar(latestRoom);
      renderDeedInspector(latestRoom, selectedInspectTileId);
      // On phones, tapping the same tile a second time opens its full Title Deed tab
      if (!isDesktopViewport() && alreadySelected) {
        setMobileActiveTab('deed');
      }
    });
  });

  bindHubActionEvents(boardEl, room);
}

function calculateNetWorth(room, player) {
  let nw = player.money || 0;
  Object.entries(room.properties || {}).forEach(([tid, st]) => {
    if (st.owner === player.username) {
      const tile = BOARD_TILES.find(t => t.id == tid);
      if (tile) {
        if (st.mortgaged) {
          nw += Math.floor(tile.price / 2);
        } else {
          nw += tile.price;
          if (st.houses > 0) {
            nw += st.houses * (tile.houseCost || 0);
          }
        }
      }
    }
  });
  return nw;
}

function buildFinishedLeaderboardHtml(room) {
  const activeSurvivors = (room.players || []).filter(p => !p.bankrupt);
  const ranked = activeSurvivors.map(p => ({
    ...p,
    nw: calculateNetWorth(room, p)
  })).sort((a, b) => b.nw - a.nw);

  const lbRows = ranked.map((p, i) => `
    <div class="flex items-center justify-between p-2.5 rounded-lg ${i === 0 ? 'bg-amber-100 border-2 border-amber-400' : 'bg-white border border-slate-300'} mb-2 shadow-sm">
      <div class="flex items-center gap-3">
        <span class="font-extrabold text-sm ${i === 0 ? 'text-amber-600' : 'text-slate-400'}">#${i + 1}</span>
        <div class="w-7 h-7 rounded-full flex items-center justify-center text-xs" style="background:${p.color}30; border:1px solid ${p.color}">
          ${p.emoji}
        </div>
        <span class="text-sm font-bold text-slate-900">${p.displayName}</span>
      </div>
      <div class="text-base font-extrabold ${i === 0 ? 'text-emerald-700' : 'text-slate-700'}">$${p.nw}</div>
    </div>
  `).join('');

  return `
    <div class="bg-slate-50 border-2 border-slate-800 rounded-xl shadow-2xl w-full max-w-sm mx-auto flex flex-col overflow-hidden">
      <div class="text-center py-3 bg-slate-900 text-white shadow-md z-10">
        <div class="text-3xl mb-1">🏆</div>
        <h2 class="text-lg font-extrabold tracking-wide">FINAL LEADERBOARD</h2>
        <p class="text-[10px] text-slate-400 uppercase">Ranked by Total Net Worth</p>
      </div>
      <div class="flex-1 overflow-y-auto p-3 bg-slate-100 max-h-72">
        ${lbRows}
      </div>
    </div>
  `;
}

function buildPhaseActionsHtml(room, activePlayer, currentTile, d1, d2, isMobileCard = false) {
  const isMyTurn = canLocalUserControlPlayer(activePlayer, room);
  const textTone = isMobileCard ? 'text-slate-100' : 'text-slate-800';

  if (room.turnPhase === 'AUCTION' || room.activeAuction) {
    const aucTile = room.activeAuction ? BOARD_TILES[room.activeAuction.tileId] : currentTile;
    const highBid = room.activeAuction ? (room.activeAuction.highBid || 0) : 0;
    const highBidder = room.activeAuction && room.activeAuction.highBidder ? `@${room.activeAuction.highBidder}` : 'No bids yet';
    return `
      <div class="flex flex-col items-center gap-2 bg-emerald-50 border-2 border-emerald-600 rounded-lg px-4 py-2.5 text-center mt-1 w-full">
        <div class="text-xs font-extrabold text-emerald-900">
          Auction in Progress: ${aucTile ? aucTile.name : 'Property'}
        </div>
        <div class="text-[11px] text-emerald-800">
          Current High Bid: <strong>$${highBid}</strong> (${highBidder})
        </div>
        <button type="button" data-hub-action="show-auction" class="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs shadow">
          Open Auction Panel
        </button>
      </div>
    `;
  }

  if (room.turnPhase === 'DEBT_RESOLUTION' && room.pendingDebt) {
    const debt = room.pendingDebt;
    const canPayNow = activePlayer.money >= debt.amount;
    const shortfall = Math.max(0, debt.amount - activePlayer.money);
    const liquidVal = getPlayerLiquidatableValue(room, activePlayer.username);
    const debtorProps = BOARD_TILES.filter(t => (room.properties || {})[t.id]?.owner === activePlayer.username);
    const creditorLabel = debt.creditor === 'ALL_PLAYERS'
      ? 'all players'
      : (debt.creditor ? `@${debt.creditor}` : 'the Bank');

    const quickPropsHtml = debtorProps.length > 0 ? `
      <div class="text-left max-h-32 overflow-y-auto space-y-1 pr-1 bg-white/95 rounded border border-red-300 p-1.5">
        ${debtorProps.map(t => {
          const st = room.properties[t.id];
          const grp = GROUP_COLORS[t.group] || { hex: '#64748b' };
          const hasGroupHouses = colorGroupHasHouses(room, t.group);
          const canSellH = canSellHouseOnTile(room, t, activePlayer.username);
          const canMort = !st.mortgaged && !hasGroupHouses;
          const canTradeThis = !hasGroupHouses;
          const mortVal = Math.floor(t.price / 2);
          const sellVal = t.houseCost ? Math.floor(t.houseCost / 2) : 0;
          return `
            <div class="flex items-center justify-between gap-1.5 text-[11px] py-1 px-1 rounded hover:bg-slate-100">
              <button type="button" data-inspect-tile="${t.id}" class="btn-debt-inspect flex items-center gap-1.5 min-w-0 text-left">
                <span class="w-2.5 h-3.5 rounded-sm border border-black/40 shrink-0" style="background:${grp.hex}"></span>
                <span class="font-bold text-slate-900 truncate">${t.name}</span>
                ${st.mortgaged ? '<span class="text-[9px] px-1 rounded bg-red-200 text-red-900 font-bold">MORT</span>' : ''}
                ${(st.houses || 0) > 0 ? `<span class="text-[9px] px-1 rounded bg-emerald-200 text-emerald-900 font-bold">${st.houses === 5 ? 'H' : st.houses + '🏠'}</span>` : ''}
              </button>
              ${isMyTurn ? `
                <div class="flex items-center gap-1 shrink-0">
                  ${canSellH ? `<button type="button" data-tile="${t.id}" class="btn-debt-sell-house px-1.5 py-1 rounded bg-amber-600 hover:bg-amber-500 text-white font-bold text-[10px]">-🏠 +$${sellVal}</button>` : ''}
                  ${canMort ? `<button type="button" data-tile="${t.id}" class="btn-debt-mortgage px-1.5 py-1 rounded bg-slate-700 hover:bg-slate-600 text-white font-bold text-[10px]">Mort +$${mortVal}</button>` : ''}
                  ${canTradeThis ? `<button type="button" data-tile="${t.id}" class="btn-debt-trade-prop px-1.5 py-1 rounded bg-sky-600 hover:bg-sky-500 text-white font-bold text-[10px]">Sell/Trade</button>` : ''}
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>
    ` : `<div class="text-[11px] text-red-800 italic">No properties owned. Trade jail cards or declare bankruptcy.</div>`;

    const hasAssetsLeft = liquidVal > 0 || debtorProps.length > 0 || (activePlayer.jailFreeCards || 0) > 0;

    return `
      <div class="bg-red-100 border-2 border-red-600 rounded-lg p-2.5 mt-1 text-center space-y-2 w-full max-w-md mx-auto">
        <div class="text-xs font-extrabold text-red-900">
          @${activePlayer.username} owes $${debt.amount} to ${creditorLabel} (${debt.reason})
        </div>
        <div class="flex items-center justify-center flex-wrap gap-1.5 text-[11px]">
          <span class="px-2 py-0.5 rounded bg-white border border-red-300 font-bold text-slate-900">Cash: $${activePlayer.money}</span>
          ${shortfall > 0
            ? `<span class="px-2 py-0.5 rounded bg-red-600 text-white font-bold">Need $${shortfall} more</span>`
            : `<span class="px-2 py-0.5 rounded bg-emerald-600 text-white font-bold">Ready to Pay!</span>`}
          ${liquidVal > 0 ? `<span class="px-2 py-0.5 rounded bg-amber-100 border border-amber-400 text-amber-900 font-semibold">Bank Value: $${liquidVal}</span>` : ''}
        </div>
        ${quickPropsHtml}
        ${isMyTurn ? `
          <div class="flex flex-wrap items-center justify-center gap-1.5 pt-1">
            <button type="button" data-hub-action="pay-debt" ${!canPayNow ? 'disabled' : ''} class="px-3.5 py-2 rounded bg-emerald-700 hover:bg-emerald-600 disabled:opacity-40 text-white font-bold text-xs shadow">
              Pay $${debt.amount}
            </button>
            <button type="button" data-hub-action="debt-trade" class="px-3 py-2 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow">
              Trade with Players
            </button>
            <button type="button" data-hub-action="bankrupt" class="px-3 py-2 rounded ${confirmBankruptcyArmed ? 'bg-red-900 ring-2 ring-red-400' : 'bg-red-700 hover:bg-red-600'} text-white font-bold text-xs">
              ${confirmBankruptcyArmed && hasAssetsLeft ? 'Confirm Bankruptcy?' : 'Declare Bankruptcy'}
            </button>
          </div>
        ` : `<div class="text-[11px] font-bold text-red-800">Waiting for @${activePlayer.username} to raise funds or declare bankruptcy...</div>`}
      </div>
    `;
  }

  if (!isMyTurn) {
    return `
      <div class="px-5 py-2.5 mt-1 rounded-lg bg-slate-900 border-2 border-slate-700 shadow-inner text-center w-full">
        <span class="text-amber-400 font-bold text-sm animate-pulse">Waiting for @${activePlayer.username} to move...</span>
      </div>
    `;
  }

  if (room.turnPhase === 'PRE_ROLL') {
    if (activePlayer.inJail) {
      return `
        <div class="flex flex-wrap items-center justify-center gap-2 mt-1 w-full">
          <button type="button" data-hub-action="roll" class="flex-1 min-w-[140px] px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs shadow">
            Roll for Doubles (${(activePlayer.jailTurns || 0) + 1}/3)
          </button>
          <button type="button" data-hub-action="pay-bail" ${activePlayer.money < 50 ? 'disabled' : ''} class="px-3.5 py-2.5 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:opacity-40 text-white font-bold text-xs">
            Pay $50 Bail
          </button>
          ${(activePlayer.jailFreeCards || 0) > 0 ? `
            <button type="button" data-hub-action="use-jail-card" class="px-3.5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-600 text-white font-bold text-xs">
              Use Jail Free Card
            </button>
          ` : ''}
        </div>
      `;
    }
    return `
      <button type="button" data-hub-action="roll" class="${isMobileCard ? 'w-full py-3 text-base' : 'px-7 py-2.5 text-sm'} mt-1 rounded-xl bg-red-600 hover:bg-red-500 text-white font-extrabold shadow-md transition flex items-center justify-center gap-2">
        <i class="fa-solid fa-dice"></i> Roll Dice
      </button>
    `;
  }

  if (room.turnPhase === 'BUY_DECISION') {
    const canAfford = activePlayer.money >= (currentTile.price || 0);
    return `
      <div class="flex flex-col items-center gap-2 mt-1 w-full">
        <div class="text-xs font-bold ${textTone}">Unowned Property: <span>${currentTile.name} ($${currentTile.price})</span></div>
        <div class="flex flex-wrap items-center justify-center gap-2 w-full">
          <button type="button" data-hub-action="buy" ${!canAfford ? 'disabled' : ''} class="${isMobileCard ? 'flex-1 py-2.5' : 'px-5 py-2'} rounded-lg bg-emerald-700 hover:bg-emerald-600 disabled:opacity-40 text-white font-bold text-xs shadow">
            Buy for $${currentTile.price}
          </button>
          <button type="button" data-hub-action="auction" class="${isMobileCard ? 'flex-1 py-2.5' : 'px-4 py-2'} rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-bold text-xs border border-slate-500">
            Auction
          </button>
        </div>
      </div>
    `;
  }

  if (room.turnPhase === 'POST_ROLL') {
    const rolledDoubles = d1 === d2 && !activePlayer.inJail && room.doublesCount > 0;
    return `
      <div class="flex flex-wrap items-center justify-center gap-2.5 mt-1 w-full">
        ${rolledDoubles ? `
          <button type="button" data-hub-action="roll" class="${isMobileCard ? 'w-full py-3 text-sm' : 'px-6 py-2 text-xs'} rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-extrabold shadow">
            🎲 Rolled Doubles! Roll Again
          </button>
        ` : `
          <button type="button" data-hub-action="end-turn" class="${isMobileCard ? 'w-full py-3 text-sm' : 'px-6 py-2 text-xs'} rounded-xl bg-slate-900 hover:bg-slate-700 border border-slate-600 text-white font-extrabold shadow">
            End Turn <i class="fa-solid fa-forward-step ml-1"></i>
          </button>
        `}
      </div>
    `;
  }

  return '';
}

function buildCenterCommandHubHtml(room) {
  const activePlayer = (room.players || [])[room.turnIndex || 0] || { username: 'unknown', position: 0, money: 0 };
  const currentTile = BOARD_TILES[activePlayer.position || 0];
  const d1 = room.lastDice ? room.lastDice[0] : 6;
  const d2 = room.lastDice ? room.lastDice[1] : 6;
  const chanceCount = Array.isArray(room.chanceDeck) ? room.chanceDeck.length : PLOT_TWIST_CARDS.length;
  const chestCount = Array.isArray(room.chestDeck) ? room.chestDeck.length : KARMA_VAULT_CARDS.length;

  if (room.activeEndVote && Date.now() > room.activeEndVote.expiresAt) {
    room.activeEndVote = null;
  }

  // On phones/tablets (< 1280px), keep the board center clean & iconic like real Monopoly mobile apps,
  // while placing full thumb-friendly controls in #mobileActionHub directly underneath!
  if (!isDesktopViewport()) {
    if (room.status === 'finished') {
      return `
        <div class="board-center items-center justify-center text-center">
          <div class="text-3xl mb-1">🏆</div>
          <div class="px-3 py-1 rounded bg-red-600 border-2 border-white text-white font-extrabold text-sm tracking-widest shadow">GAME OVER</div>
          <div class="text-xs font-extrabold text-emerald-900 mt-1.5 px-2">${room.winnerName || 'Final Leaderboard Below'}</div>
        </div>
      `;
    }

    return `
      <div class="board-center items-center justify-between text-center">
        <div class="w-full flex items-center justify-between gap-1.5">
          <div class="bg-amber-50 border border-slate-800 rounded px-1.5 py-1 flex items-center gap-1 shadow-sm">
            <span class="text-xs">❓</span>
            <span class="text-[9px] font-extrabold text-slate-900">${chanceCount}</span>
          </div>
          <div class="px-2.5 py-0.5 rounded bg-red-600 border border-white shadow text-white font-extrabold text-xs tracking-wider">
            COPYPOLY
          </div>
          <div class="bg-sky-50 border border-slate-800 rounded px-1.5 py-1 flex items-center gap-1 shadow-sm">
            <span class="text-[9px] font-extrabold text-slate-900">${chestCount}</span>
            <span class="text-xs">📦</span>
          </div>
        </div>

        <div class="flex flex-col items-center justify-center gap-1.5">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 sm:w-12 sm:h-12 rounded-lg bg-white text-slate-900 font-extrabold text-lg sm:text-2xl flex items-center justify-center shadow border-2 border-slate-900 ${isRollingAnim ? 'dice-rolling' : ''}">
              ${d1}
            </div>
            <div class="w-9 h-9 sm:w-12 sm:h-12 rounded-lg bg-white text-slate-900 font-extrabold text-lg sm:text-2xl flex items-center justify-center shadow border-2 border-slate-900 ${isRollingAnim ? 'dice-rolling' : ''}">
              ${d2}
            </div>
          </div>
          <div class="flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/90 border border-slate-700 shadow-sm max-w-full">
            <span class="w-4 h-4 rounded-full flex items-center justify-center text-[10px] border border-black shrink-0" style="background:${activePlayer.color || '#fff'}">${activePlayer.emoji || '👤'}</span>
            <span class="text-[10px] font-extrabold text-slate-900 truncate">@${activePlayer.username}</span>
          </div>
        </div>

        <div class="text-[9px] sm:text-[11px] font-bold text-slate-800 bg-white/80 px-2 py-0.5 rounded border border-slate-500 truncate max-w-full">
          ${currentTile ? currentTile.name : 'GO'}
        </div>
      </div>
    `;
  }

  // Desktop (>= 1280px) classic full board center command hub
  if (room.status === 'finished') {
    return `
      <div class="board-center items-center justify-center p-3">
        ${buildFinishedLeaderboardHtml(room)}
      </div>
    `;
  }

  const phaseActionsHtml = buildPhaseActionsHtml(room, activePlayer, currentTile, d1, d2, false);

  const voteActive = !!room.activeEndVote;
  const endBtnText = voteActive ? 'Vote in Progress...' : 'Vote to End Game';
  const endBtnClass = voteActive
    ? 'bg-red-200 border-red-300 text-red-700 opacity-75 cursor-not-allowed'
    : 'bg-red-100 hover:bg-red-200 border-red-300 text-red-900 shadow-sm';

  const amIPlaying = myAccount && (room.players || []).some(p => p.username === myAccount.username && !p.bankrupt);
  const resignBtnHtml = amIPlaying
    ? `<button type="button" data-hub-action="open-resign" class="px-2 py-1.5 rounded font-bold text-[9px] uppercase border bg-red-50 hover:bg-red-100 border-red-300 text-red-800 transition shadow-sm" title="Resign and leave the game">Resign</button>`
    : '';

  return `
    <div class="board-center">
      <!-- Top Row: Classic Card Decks & COPYPOLY Logo -->
      <div class="flex items-center justify-between gap-3">
        <div class="flex-1 bg-amber-50 border-2 border-slate-800 rounded-lg p-2 flex items-center gap-2 shadow-sm">
          <div class="w-8 h-10 rounded bg-amber-400 border border-slate-900 flex items-center justify-center font-bold text-base">❓</div>
          <div class="leading-tight">
            <div class="text-xs font-extrabold text-slate-900 uppercase">Chance</div>
            <div class="text-[10px] text-slate-600">${chanceCount} cards in deck</div>
          </div>
        </div>

        <div class="px-5 py-2 rounded bg-red-600 border-2 border-white shadow-md text-center hidden sm:block">
          <div class="font-extrabold text-lg tracking-widest text-white">COPYPOLY</div>
        </div>

        <div class="flex-1 bg-sky-50 border-2 border-slate-800 rounded-lg p-2 flex items-center justify-end gap-2 text-right shadow-sm">
          <div class="leading-tight">
            <div class="text-xs font-extrabold text-slate-900 uppercase">Community</div>
            <div class="text-[10px] text-slate-600">${chestCount} cards in deck</div>
          </div>
          <div class="w-8 h-10 rounded bg-sky-400 border border-slate-900 flex items-center justify-center font-bold text-base">📦</div>
        </div>
      </div>

      <!-- Center Stage: Active Turn Card & Classic White Dice -->
      <div class="flex-1 flex flex-col items-center justify-center my-2.5 px-4 py-3 rounded-xl bg-white/85 border-2 border-slate-800 shadow-sm overflow-y-auto">
        <div class="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 border border-slate-400 mb-2">
          <span class="w-5 h-5 rounded-full flex items-center justify-center text-xs border border-black" style="background:${activePlayer.color || '#fff'}">${activePlayer.emoji || '👤'}</span>
          <span class="text-xs font-bold text-slate-900">${activePlayer.displayName || activePlayer.username}</span>
          <span class="text-xs text-slate-600">(@${activePlayer.username})</span>
          <span class="text-xs font-extrabold text-emerald-700 ml-1">$${activePlayer.money || 0}</span>
        </div>

        <div class="flex items-center gap-4 my-1.5">
          <div class="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-white text-slate-900 font-extrabold text-2xl flex items-center justify-center shadow-md border-2 border-slate-900 ${isRollingAnim ? 'dice-rolling' : ''}">
            ${d1}
          </div>
          <div class="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-white text-slate-900 font-extrabold text-2xl flex items-center justify-center shadow-md border-2 border-slate-900 ${isRollingAnim ? 'dice-rolling' : ''}">
            ${d2}
          </div>
        </div>

        <div class="text-xs text-slate-700 mb-1 text-center">
          Current Space: <strong class="text-slate-950">${currentTile ? currentTile.name : 'Unknown'}</strong>
          ${activePlayer.inJail ? '<span class="ml-1 text-red-600 font-bold">(In Jail)</span>' : ''}
        </div>

        ${phaseActionsHtml}

        ${room.lastCard ? `
          <div class="mt-2.5 px-3 py-1.5 rounded-lg bg-amber-100 border border-amber-500 text-center max-w-md">
            <div class="text-[11px] uppercase text-amber-900 font-bold">${room.lastCard.deck}: ${room.lastCard.title}</div>
            <div class="text-xs text-slate-800">${room.lastCard.desc}</div>
          </div>
        ` : ''}
      </div>

      <!-- Bottom Quick Bar -->
      <div class="flex items-center justify-between gap-1.5 bg-white/90 border-2 border-slate-800 rounded-lg px-2 py-1.5">
        <div class="flex gap-1.5 shrink-0">
          <button type="button" data-hub-action="vote-end" ${voteActive ? 'disabled' : ''} class="px-2 py-1.5 rounded font-bold text-[9px] uppercase border transition ${endBtnClass}" title="End the game and calculate final Net Worth">
            ${endBtnText}
          </button>
          ${resignBtnHtml}
        </div>
        <div class="text-[9px] font-semibold text-slate-600 text-center flex-1 leading-tight px-1 hidden sm:block">
          Click board properties to view Deeds or Build.
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          ${room.activeTrade ? `
            <button type="button" data-hub-action="show-trade" class="px-2 py-1.5 rounded bg-sky-600 hover:bg-sky-500 text-white font-bold text-[10px] uppercase transition whitespace-nowrap shadow-sm">
              Pending Trade
            </button>
          ` : ''}
          <button type="button" data-hub-action="open-trade" class="px-3 py-1.5 rounded bg-amber-50 hover:bg-amber-100 border border-amber-500 text-amber-900 font-bold text-[10px] uppercase transition shadow-sm">
            Trade Hub
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderMobileActionHub(room) {
  const hubEl = document.getElementById('mobileActionHub');
  if (!hubEl) return;

  if (isDesktopViewport()) {
    hubEl.innerHTML = '';
    return;
  }

  if (room.status === 'finished') {
    hubEl.innerHTML = buildFinishedLeaderboardHtml(room);
    return;
  }

  const activePlayer = (room.players || [])[room.turnIndex || 0] || { username: 'unknown', position: 0, money: 0 };
  const currentTile = BOARD_TILES[activePlayer.position || 0];
  const d1 = room.lastDice ? room.lastDice[0] : 6;
  const d2 = room.lastDice ? room.lastDice[1] : 6;

  const phaseActionsHtml = buildPhaseActionsHtml(room, activePlayer, currentTile, d1, d2, true);
  const voteActive = !!room.activeEndVote;
  const amIPlaying = myAccount && (room.players || []).some(p => p.username === myAccount.username && !p.bankrupt);

  hubEl.innerHTML = `
    <div class="bg-slate-800 border-2 border-slate-700 rounded-xl p-3 shadow-lg space-y-2.5">
      <div class="flex items-center justify-between gap-2 pb-2 border-b border-slate-700">
        <div class="flex items-center gap-2 min-w-0">
          <span class="w-7 h-7 rounded-full flex items-center justify-center text-sm border-2 shrink-0" style="background:${activePlayer.color || '#fff'}30; border-color:${activePlayer.color || '#fff'}">
            ${activePlayer.emoji || '👤'}
          </span>
          <div class="min-w-0 leading-tight">
            <div class="text-xs font-extrabold text-white truncate">
              ${activePlayer.displayName || activePlayer.username}
              <span class="text-emerald-400 font-semibold">@${activePlayer.username}</span>
            </div>
            <div class="text-[11px] text-slate-300 truncate">
              On <strong class="text-white">${currentTile ? currentTile.name : 'GO'}</strong>
              ${activePlayer.inJail ? '<span class="text-red-400 font-bold ml-1">(In Jail)</span>' : ''}
            </div>
          </div>
        </div>
        <div class="text-right shrink-0">
          <div class="text-sm font-extrabold ${(activePlayer.money || 0) < 100 ? 'text-red-400' : 'text-emerald-400'}">$${activePlayer.money || 0}</div>
          <div class="text-[10px] text-slate-400">Turn #${room.turnNumber || 1}</div>
        </div>
      </div>

      ${phaseActionsHtml}

      ${room.lastCard ? `
        <div class="px-3 py-2 rounded-lg bg-amber-950/60 border border-amber-500/70 text-center">
          <div class="text-[11px] uppercase text-amber-300 font-bold">${room.lastCard.deck}: ${room.lastCard.title}</div>
          <div class="text-xs text-amber-100 mt-0.5">${room.lastCard.desc}</div>
        </div>
      ` : ''}

      <div class="grid grid-cols-3 gap-1.5 pt-2 border-t border-slate-700">
        <button type="button" data-hub-action="open-trade" class="py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow transition">
          <i class="fa-solid fa-handshake mr-1"></i>Trade
        </button>
        <button type="button" data-hub-action="vote-end" ${voteActive ? 'disabled' : ''} class="py-2 rounded-lg bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-slate-100 font-bold text-xs transition">
          ${voteActive ? 'Voting...' : 'End Vote'}
        </button>
        ${amIPlaying ? `
          <button type="button" data-hub-action="open-resign" class="py-2 rounded-lg bg-red-600/20 hover:bg-red-600/35 border border-red-500/40 text-red-300 font-bold text-xs transition">
            Resign
          </button>
        ` : `
          <button type="button" data-hub-action="show-trade" ${!room.activeTrade ? 'disabled' : ''} class="py-2 rounded-lg bg-sky-600/30 disabled:opacity-30 text-sky-200 font-bold text-xs transition">
            Offer
          </button>
        `}
      </div>
      ${room.activeTrade ? `
        <button type="button" data-hub-action="show-trade" class="w-full py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs shadow transition">
          <i class="fa-solid fa-bell mr-1"></i>View Pending Trade Offer
        </button>
      ` : ''}
    </div>
  `;

  bindHubActionEvents(hubEl, room);
}

function bindHubActionEvents(containerEl, room) {
  if (!containerEl) return;
  const getLatest = () => allRoomsMap[currentRoomId] || room;

  containerEl.querySelectorAll('[data-hub-action]').forEach(btn => {
    btn.addEventListener('click', () => {
      const latest = getLatest();
      const action = btn.dataset.hubAction;
      if (action === 'roll') executeDiceRoll(latest);
      else if (action === 'pay-bail') executePayJailBail(latest);
      else if (action === 'use-jail-card') executeUseJailCard(latest);
      else if (action === 'buy') executeBuyProperty(latest);
      else if (action === 'auction') executeStartAuction(latest);
      else if (action === 'show-auction') setAuctionMinimized(false);
      else if (action === 'end-turn') executeEndTurn(latest);
      else if (action === 'pay-debt') executePayPendingDebt(latest);
      else if (action === 'debt-trade') {
        const debtor = latest.players[latest.turnIndex];
        openTradeHubModal(latest, null, { fromUser: debtor?.username });
      } else if (action === 'bankrupt') {
        const activePlayer = latest.players[latest.turnIndex];
        const hasAssets = activePlayer && (
          getPlayerLiquidatableValue(latest, activePlayer.username) > 0 ||
          BOARD_TILES.some(t => (latest.properties || {})[t.id]?.owner === activePlayer.username) ||
          (activePlayer.jailFreeCards || 0) > 0
        );
        if (hasAssets && !confirmBankruptcyArmed) {
          confirmBankruptcyArmed = true;
          showToast('You still have properties or houses you can mortgage or trade! Click "Confirm Bankruptcy?" again to forfeit.', 'amber');
          renderMonopolyGrid(latest);
          renderMobileActionHub(latest);
          return;
        }
        executeDeclareBankruptcy(latest);
      } else if (action === 'show-trade') setIncomingTradeMinimized(false);
      else if (action === 'open-trade') openTradeHubModal(latest);
      else if (action === 'vote-end') executeVoteEndGame(latest);
      else if (action === 'open-resign') {
        const modal = document.getElementById('modalResignConfirm');
        if (modal) modal.classList.remove('hidden');
      }
    });
  });

  containerEl.querySelectorAll('.btn-debt-inspect').forEach(btn => {
    btn.addEventListener('click', () => {
      const latest = getLatest();
      selectedInspectTileId = parseInt(btn.dataset.inspectTile, 10);
      renderMonopolyGrid(latest);
      renderMobileSelectedTileBar(latest);
      renderDeedInspector(latest, selectedInspectTileId);
      if (!isDesktopViewport()) setMobileActiveTab('deed');
    });
  });

  containerEl.querySelectorAll('.btn-debt-sell-house').forEach(btn => {
    btn.addEventListener('click', () => handleSellHouse(getLatest(), parseInt(btn.dataset.tile, 10)));
  });

  containerEl.querySelectorAll('.btn-debt-mortgage').forEach(btn => {
    btn.addEventListener('click', () => handleToggleMortgage(getLatest(), parseInt(btn.dataset.tile, 10)));
  });

  containerEl.querySelectorAll('.btn-debt-trade-prop').forEach(btn => {
    btn.addEventListener('click', () => {
      const latest = getLatest();
      const tileId = parseInt(btn.dataset.tile, 10);
      const debtor = latest.players[latest.turnIndex];
      openTradeHubModal(latest, null, { fromUser: debtor?.username, preselectOfferPropId: tileId });
    });
  });
}

// ============================================================================
// 7. MONOPOLY GAMEPLAY MECHANICS
// ============================================================================
function playerOwnsFullColorGroup(room, ownerUsername, groupKey) {
  if (!groupKey || !ownerUsername) return false;
  const groupTiles = BOARD_TILES.filter(t => t.group === groupKey);
  return groupTiles.every(t => {
    const st = (room.properties || {})[t.id];
    return st && st.owner === ownerUsername && !st.mortgaged;
  });
}

function calculateRentForTile(room, tile, diceTotal) {
  const st = (room.properties || {})[tile.id];
  if (!st || !st.owner || st.mortgaged) return 0;

  if (tile.type === 'prop') {
    const houses = st.houses || 0;
    if (houses > 0) return tile.rent[houses];
    const hasMonopoly = playerOwnsFullColorGroup(room, st.owner, tile.group);
    return hasMonopoly ? tile.rent[0] * 2 : tile.rent[0];
  }

  if (tile.type === 'transit') {
    const ownedStations = BOARD_TILES.filter(
      t => t.type === 'transit' && room.properties[t.id]?.owner === st.owner && !room.properties[t.id]?.mortgaged
    ).length;
    return [0, 25, 50, 100, 200][ownedStations] || 25;
  }

  if (tile.type === 'utility') {
    const ownedUtils = BOARD_TILES.filter(
      t => t.type === 'utility' && room.properties[t.id]?.owner === st.owner && !room.properties[t.id]?.mortgaged
    ).length;
    return ownedUtils >= 2 ? diceTotal * 10 : diceTotal * 4;
  }

  return 0;
}

async function executeDiceRoll(room) {
  if (isRollingAnim || room.activeAuction) return;
  const player = room.players[room.turnIndex];
  if (!player || player.bankrupt) return;

  const canRollDoublesAgain = room.turnPhase === 'POST_ROLL' && room.lastDice && room.lastDice[0] === room.lastDice[1] && (room.doublesCount || 0) > 0 && !player.inJail;
  if (room.turnPhase !== 'PRE_ROLL' && !canRollDoublesAgain) return;

  isRollingAnim = true;
  playSfx('dice');
  renderMonopolyGrid(room);

  await new Promise(r => setTimeout(r, 350));
  isRollingAnim = false;

  const d1 = Math.floor(Math.random() * 6) + 1;
  const d2 = Math.floor(Math.random() * 6) + 1;
  const total = d1 + d2;
  const isDoubles = d1 === d2;

  room.lastDice = [d1, d2];
  room.lastCard = null;

  if (player.inJail) {
    if (isDoubles) {
      player.inJail = false;
      player.jailTurns = 0;
      room.doublesCount = 0;
      room.logs.unshift({
        time: Date.now(),
        text: `@${player.username} rolled doubles (${d1}+${d2}) and got out of Jail!`
      });
      await movePlayerAndResolveTile(room, player, total);
    } else {
      player.jailTurns += 1;
      if (player.jailTurns >= 3) {
        if (player.money >= 50) {
          player.inJail = false;
          player.jailTurns = 0;
          room.logs.unshift({
            time: Date.now(),
            text: `@${player.username} paid $50 bail after 3 turns and moved ${total} spaces.`
          });
          chargePlayerOrCreateDebt(room, player, 50, null, 'Mandatory Jail Bail');
          await movePlayerAndResolveTile(room, player, total);
        } else {
          chargePlayerOrCreateDebt(room, player, 50, null, 'Mandatory Jail Bail (3rd Turn)', {
            afterPayMoveSteps: total,
            releaseFromJailOnPay: true
          });
        }
      } else {
        room.logs.unshift({
          time: Date.now(),
          text: `@${player.username} rolled ${d1}+${d2} (no doubles) and stays in Jail (${player.jailTurns}/3).`
        });
        room.turnPhase = 'POST_ROLL';
      }
    }
    await saveRoomState(room);
    return;
  }

  if (isDoubles) {
    room.doublesCount = (room.doublesCount || 0) + 1;
    if (room.doublesCount >= 3) {
      sendPlayerToSlammer(room, player, 'Rolled 3 consecutive doubles');
      await saveRoomState(room);
      return;
    }
  } else {
    room.doublesCount = 0;
  }

  room.logs.unshift({
    time: Date.now(),
    text: `@${player.username} rolled ${d1} + ${d2} = ${total}${isDoubles ? ' (Doubles!)' : ''}.`
  });

  await movePlayerAndResolveTile(room, player, total);
  await saveRoomState(room);
}

function sendPlayerToSlammer(room, player, reason) {
  player.position = 10;
  player.inJail = true;
  player.jailTurns = 0;
  room.doublesCount = 0;
  room.turnPhase = 'POST_ROLL';
  playSfx('jail');
  room.logs.unshift({
    time: Date.now(),
    text: `@${player.username} was sent to Jail (${reason}).`
  });
}

async function movePlayerAndResolveTile(room, player, steps) {
  const oldPos = player.position;
  const newPos = (oldPos + steps + 40) % 40;

  if (steps > 0 && newPos < oldPos) {
    player.money += 200;
    playSfx('cash');
    room.logs.unshift({
      time: Date.now(),
      text: `@${player.username} passed GO and collected $200.`
    });
  }

  player.position = newPos;
  selectedInspectTileId = newPos;
  await resolveLandingOnTile(room, player);
}

async function resolveLandingOnTile(room, player) {
  const tile = BOARD_TILES[player.position];
  const diceSum = (room.lastDice[0] || 1) + (room.lastDice[1] || 1);

  if (tile.type === 'go' || tile.type === 'jail' || tile.type === 'parking') {
    room.turnPhase = 'POST_ROLL';
    return;
  }

  if (tile.type === 'gotojail') {
    sendPlayerToSlammer(room, player, 'Landed on Go To Jail');
    return;
  }

  if (tile.type === 'tax') {
    chargePlayerOrCreateDebt(room, player, tile.price, null, tile.name);
    return;
  }

  if (tile.type === 'chance' || tile.type === 'chest') {
    const deckType = tile.type === 'chance' ? 'chance' : 'chest';
    const deckLabel = deckType === 'chance' ? 'Chance' : 'Community Chest';
    const { card } = drawCardFromDeck(room, deckType);
    if (!card) {
      room.turnPhase = 'POST_ROLL';
      return;
    }
    room.lastCard = { deck: deckLabel, title: card.title, desc: card.desc };
    room.logs.unshift({
      time: Date.now(),
      text: `@${player.username} drew ${deckLabel}: "${card.title}" — ${card.desc}`
    });
    await applyDeckCardEffect(room, player, card, deckType);
    return;
  }

  if (tile.type === 'prop' || tile.type === 'transit' || tile.type === 'utility') {
    const propState = room.properties[tile.id];
    if (!propState || !propState.owner) {
      room.turnPhase = 'BUY_DECISION';
      return;
    }

    if (propState.owner === player.username || propState.mortgaged) {
      room.turnPhase = 'POST_ROLL';
      return;
    }

    const rentAmount = calculateRentForTile(room, tile, diceSum);
    if (rentAmount > 0) {
      chargePlayerOrCreateDebt(room, player, rentAmount, propState.owner, `Rent at ${tile.name}`);
    } else {
      room.turnPhase = 'POST_ROLL';
    }
  }
}

async function applyDeckCardEffect(room, player, card, deckType = 'chance') {
  if (card.action === 'move') {
    const oldPos = player.position;
    if (card.target < oldPos) {
      player.money += 200;
      room.logs.unshift({
        time: Date.now(),
        text: `@${player.username} passed GO and collected $200.`
      });
    }
    player.position = card.target;
    selectedInspectTileId = card.target;
    await resolveLandingOnTile(room, player);
  } else if (card.action === 'moveback') {
    player.position = (player.position - card.steps + 40) % 40;
    selectedInspectTileId = player.position;
    await resolveLandingOnTile(room, player);
  } else if (card.action === 'gotojail') {
    sendPlayerToSlammer(room, player, card.title);
  } else if (card.action === 'jailcard') {
    if (!Array.isArray(player.jailFreeDecks)) player.jailFreeDecks = [];
    if (!player.jailFreeDecks.includes(deckType)) {
      player.jailFreeDecks.push(deckType);
    }
    player.jailFreeCards = player.jailFreeDecks.length;
    const deckName = deckType === 'chance' ? 'Chance' : 'Community Chest';
    room.logs.unshift({
      time: Date.now(),
      text: `🎫 @${player.username} kept the ${deckName} Get Out of Jail Free card (out of deck until used).`
    });
    playSfx('buy');
    room.turnPhase = 'POST_ROLL';
  } else if (card.action === 'cash') {
    if (card.amount >= 0) {
      player.money += card.amount;
      playSfx('cash');
      room.turnPhase = 'POST_ROLL';
    } else {
      chargePlayerOrCreateDebt(room, player, Math.abs(card.amount), null, card.title);
    }
  } else if (card.action === 'payeach') {
    const others = room.players.filter(p => !p.bankrupt && p.username !== player.username);
    const totalOwed = others.length * card.amount;
    if (totalOwed === 0) {
      room.turnPhase = 'POST_ROLL';
    } else {
      chargePlayerOrCreateDebt(room, player, totalOwed, 'ALL_PLAYERS', card.title, {
        perPlayerAmount: card.amount
      });
    }
  } else if (card.action === 'collecteach') {
    const others = room.players.filter(p => !p.bankrupt && p.username !== player.username);
    let collected = 0;
    others.forEach(o => {
      const give = Math.min(o.money, card.amount);
      o.money -= give;
      collected += give;
    });
    player.money += collected;
    playSfx('cash');
    room.logs.unshift({
      time: Date.now(),
      text: `@${player.username} collected $${collected} total from other players.`
    });
    room.turnPhase = 'POST_ROLL';
  } else if (card.action === 'repairs') {
    let fee = 0;
    Object.entries(room.properties).forEach(([tid, st]) => {
      if (st.owner === player.username && st.houses > 0) {
        if (st.houses === 5) fee += card.hotel;
        else fee += st.houses * card.house;
      }
    });
    if (fee > 0) {
      chargePlayerOrCreateDebt(room, player, fee, null, `${card.title} ($${fee})`);
    } else {
      room.turnPhase = 'POST_ROLL';
    }
  }
}

function chargePlayerOrCreateDebt(room, player, amount, creditorUsername, reason, extraOptions = {}) {
  if (player.money >= amount) {
    player.money -= amount;
    if (creditorUsername === 'ALL_PLAYERS') {
      const others = room.players.filter(p => !p.bankrupt && p.username !== player.username);
      const perPlayer = extraOptions.perPlayerAmount || (others.length > 0 ? Math.floor(amount / others.length) : 0);
      others.forEach(o => { o.money += perPlayer; });
      room.logs.unshift({
        time: Date.now(),
        text: `@${player.username} paid $${perPlayer} to each player ($${amount} total — ${reason}).`
      });
    } else if (creditorUsername) {
      const cred = room.players.find(p => p.username === creditorUsername);
      if (cred) cred.money += amount;
      room.logs.unshift({
        time: Date.now(),
        text: `@${player.username} paid $${amount} to @${creditorUsername} (${reason}).`
      });
    } else {
      room.logs.unshift({
        time: Date.now(),
        text: `@${player.username} paid $${amount} to the Bank (${reason}).`
      });
    }
    playSfx('cash');
    confirmBankruptcyArmed = false;
    room.pendingDebt = null;
    room.turnPhase = 'POST_ROLL';
  } else {
    confirmBankruptcyArmed = false;
    room.pendingDebt = {
      debtor: player.username,
      creditor: creditorUsername || null,
      amount,
      reason,
      perPlayerAmount: extraOptions.perPlayerAmount || null,
      afterPayMoveSteps: extraOptions.afterPayMoveSteps || 0,
      releaseFromJailOnPay: !!extraOptions.releaseFromJailOnPay
    };
    room.turnPhase = 'DEBT_RESOLUTION';
    playSfx('jail');
    room.logs.unshift({
      time: Date.now(),
      text: `@${player.username} owes $${amount} (${reason}) but only has $${player.money}. Sell houses, mortgage, or trade to raise cash!`
    });
  }
}

async function executePayJailBail(room) {
  const player = room.players[room.turnIndex];
  if (!player || !player.inJail || player.money < 50) return;
  player.money -= 50;
  player.inJail = false;
  player.jailTurns = 0;
  playSfx('cash');
  room.logs.unshift({
    time: Date.now(),
    text: `@${player.username} paid $50 bail and left Jail.`
  });
  await saveRoomState(room);
}

async function executeUseJailCard(room) {
  const player = room.players[room.turnIndex];
  ensureDecksInitialized(room);
  if (!player || !player.inJail || (player.jailFreeCards || 0) <= 0) return;

  if (!Array.isArray(player.jailFreeDecks)) player.jailFreeDecks = [];
  const returnedDeckType = player.jailFreeDecks.shift() || 'chance';
  player.jailFreeCards = player.jailFreeDecks.length;
  player.inJail = false;
  player.jailTurns = 0;

  // Return the card to the bottom of its original deck so it can be drawn again
  returnJailCardToDeckBottom(room, returnedDeckType);

  const deckLabel = returnedDeckType === 'chance' ? 'Chance' : 'Community Chest';
  playSfx('buy');
  room.logs.unshift({
    time: Date.now(),
    text: `🎫 @${player.username} used a Get Out of Jail Free card (returned to bottom of ${deckLabel} deck).`
  });
  await saveRoomState(room);
}

async function executeBuyProperty(room) {
  if (room.turnPhase !== 'BUY_DECISION') return;
  const player = room.players[room.turnIndex];
  const tile = BOARD_TILES[player.position];
  if (!tile || player.money < tile.price) return;
  if ((room.properties || {})[tile.id]?.owner) return;

  player.money -= tile.price;
  room.properties[tile.id] = {
    owner: player.username,
    houses: 0,
    mortgaged: false
  };
  room.turnPhase = 'POST_ROLL';
  playSfx('buy');
  room.logs.unshift({
    time: Date.now(),
    text: `@${player.username} bought ${tile.name} for $${tile.price}.`
  });
  await saveRoomState(room);
}

async function executeStartAuction(room) {
  if (room.turnPhase !== 'BUY_DECISION') return;
  const player = room.players[room.turnIndex];
  const tile = BOARD_TILES[player.position];
  if (!tile || (room.properties || {})[tile.id]?.owner) return;

  room.turnPhase = 'AUCTION';
  room.activeAuction = {
    id: 'auc_' + Date.now(),
    tileId: tile.id,
    highBid: 0,
    highBidder: null,
    passedPlayers: [],
    endTime: Date.now() + 60000
  };
  auctionMinimized = false;

  playSfx('trade');
  room.logs.unshift({
    time: Date.now(),
    text: `${tile.name} is up for auction! Bidding starts at $1 (60s timer).`
  });
  await saveRoomState(room);
}

async function finalizeActiveAuction(room) {
  const auc = room.activeAuction;
  if (!auc) return;
  const tile = BOARD_TILES[auc.tileId];

  if (auc.highBidder) {
    const winner = room.players.find(p => p.username === auc.highBidder && !p.bankrupt);
    if (winner && winner.money >= auc.highBid) {
      winner.money -= auc.highBid;
      room.properties[auc.tileId] = {
        owner: winner.username,
        houses: 0,
        mortgaged: false
      };
      room.logs.unshift({
        time: Date.now(),
        text: `🔨 SOLD! @${winner.username} won ${tile.name} at auction for $${auc.highBid}!`
      });
    } else {
      room.logs.unshift({
        time: Date.now(),
        text: `🔨 Auction ended, but @${auc.highBidder} couldn't pay $${auc.highBid}. ${tile.name} remains unowned.`
      });
    }
  } else {
    room.logs.unshift({
      time: Date.now(),
      text: `🔨 No bids were placed — ${tile.name} remains unowned.`
    });
  }

  room.activeAuction = null;
  room.turnPhase = 'POST_ROLL';
  playSfx('buy');
  await saveRoomState(room);
}

async function executePayPendingDebt(room) {
  const player = room.players[room.turnIndex];
  const debt = room.pendingDebt;
  if (!debt || player.money < debt.amount) return;

  const afterSteps = debt.afterPayMoveSteps || 0;
  const releaseJail = !!debt.releaseFromJailOnPay;

  chargePlayerOrCreateDebt(room, player, debt.amount, debt.creditor, debt.reason, {
    perPlayerAmount: debt.perPlayerAmount
  });

  if (releaseJail) {
    player.inJail = false;
    player.jailTurns = 0;
  }
  if (afterSteps > 0) {
    room.logs.unshift({
      time: Date.now(),
      text: `@${player.username} left Jail after paying bail and moved ${afterSteps} spaces.`
    });
    await movePlayerAndResolveTile(room, player, afterSteps);
  }

  await saveRoomState(room);
}

async function executeDeclareBankruptcy(room) {
  const player = room.players[room.turnIndex];
  const debt = room.pendingDebt;
  confirmBankruptcyArmed = false;
  player.bankrupt = true;

  if (room.activeTrade && (room.activeTrade.from === player.username || room.activeTrade.to === player.username)) {
    room.activeTrade = null;
  }

  const creditor = debt && debt.creditor && debt.creditor !== 'ALL_PLAYERS'
    ? room.players.find(p => p.username === debt.creditor && !p.bankrupt)
    : null;

  if (creditor) {
    let houseLiquidation = 0;
    Object.entries(room.properties).forEach(([tid, st]) => {
      if (st.owner === player.username) {
        const tile = BOARD_TILES[parseInt(tid, 10)];
        if ((st.houses || 0) > 0 && tile && tile.houseCost) {
          houseLiquidation += st.houses * Math.floor(tile.houseCost / 2);
          st.houses = 0;
        }
        st.owner = creditor.username;
      }
    });
    creditor.money += Math.max(0, player.money) + houseLiquidation;
    if (!Array.isArray(creditor.jailFreeDecks)) creditor.jailFreeDecks = [];
    (player.jailFreeDecks || []).forEach(src => {
      if (!creditor.jailFreeDecks.includes(src)) creditor.jailFreeDecks.push(src);
    });
    creditor.jailFreeCards = creditor.jailFreeDecks.length;
    room.logs.unshift({
      time: Date.now(),
      text: `@${player.username} declared bankruptcy to @${creditor.username}${houseLiquidation > 0 ? ` (+$${houseLiquidation} from liquidated buildings)` : ''}.`
    });
  } else {
    Object.entries(room.properties).forEach(([tid, st]) => {
      if (st.owner === player.username) delete room.properties[tid];
    });
    // Return any held Get Out of Jail Free cards to the bottom of their decks
    (player.jailFreeDecks || []).forEach(src => returnJailCardToDeckBottom(room, src));
    room.logs.unshift({
      time: Date.now(),
      text: `@${player.username} declared bankruptcy to the Bank. Their properties returned to the Bank.`
    });
  }

  player.money = 0;
  player.jailFreeDecks = [];
  player.jailFreeCards = 0;
  room.pendingDebt = null;
  room.turnPhase = 'POST_ROLL';

  const survivors = room.players.filter(p => !p.bankrupt);
  if (survivors.length === 1) {
    room.status = 'finished';
    room.winnerName = `${survivors[0].displayName} (@${survivors[0].username})`;
    room.logs.unshift({
      time: Date.now(),
      text: `GAME OVER! @${survivors[0].username} wins COPYPOLY!`
    });
    playSfx('trade');
    await saveRoomState(room);
    return;
  }

  await executeEndTurn(room);
}

async function executeEndTurn(room) {
  if (room.activeAuction || room.turnPhase === 'DEBT_RESOLUTION' || room.turnPhase === 'BUY_DECISION') return;
  const totalPlayers = (room.players || []).length;
  if (totalPlayers < 2) return;

  let nextIdx = room.turnIndex;
  for (let i = 0; i < totalPlayers; i++) {
    nextIdx = (nextIdx + 1) % totalPlayers;
    if (!room.players[nextIdx].bankrupt) break;
  }

  room.turnIndex = nextIdx;
  room.turnNumber = (room.turnNumber || 1) + 1;
  room.turnPhase = 'PRE_ROLL';
  room.doublesCount = 0;
  room.lastCard = null;
  confirmBankruptcyArmed = false;

  const nextPlayer = room.players[nextIdx];
  selectedInspectTileId = nextPlayer.position;

  await saveRoomState(room);
}

// ============================================================================
// 8. BUILDING HOUSES / HOTELS & MORTGAGING
// ============================================================================
function canBuildHouseOnTile(room, tile, ownerUsername) {
  if (tile.type !== 'prop') return false;
  if (room.pendingDebt && room.pendingDebt.debtor === ownerUsername) return false;
  const st = (room.properties || {})[tile.id];
  if (!st || st.owner !== ownerUsername || st.mortgaged) return false;
  if ((st.houses || 0) >= 5) return false;
  if (!playerOwnsFullColorGroup(room, ownerUsername, tile.group)) return false;

  const player = (room.players || []).find(p => p.username === ownerUsername);
  if (!player || player.money < tile.houseCost) return false;

  const groupTiles = BOARD_TILES.filter(t => t.group === tile.group);
  const minHouses = Math.min(...groupTiles.map(t => room.properties[t.id]?.houses || 0));
  return (st.houses || 0) <= minHouses;
}

function canSellHouseOnTile(room, tile, ownerUsername) {
  if (tile.type !== 'prop') return false;
  const st = (room.properties || {})[tile.id];
  if (!st || st.owner !== ownerUsername || (st.houses || 0) <= 0) return false;

  const groupTiles = BOARD_TILES.filter(t => t.group === tile.group);
  const maxHouses = Math.max(...groupTiles.map(t => room.properties[t.id]?.houses || 0));
  return (st.houses || 0) >= maxHouses;
}

async function handleBuildHouse(room, tileId) {
  const tile = BOARD_TILES[tileId];
  const st = room.properties[tileId];
  if (!st || !canBuildHouseOnTile(room, tile, st.owner)) return;

  const player = room.players.find(p => p.username === st.owner);
  if (!canLocalUserControlPlayer(player, room)) {
    showToast(`Only @${player.username} can build on their properties.`, 'amber');
    return;
  }
  player.money -= tile.houseCost;
  st.houses = (st.houses || 0) + 1;

  const label = st.houses === 5 ? 'a Hotel' : `House #${st.houses}`;
  playSfx('buy');
  room.logs.unshift({
    time: Date.now(),
    text: `@${player.username} built ${label} on ${tile.name} ($${tile.houseCost}).`
  });
  await saveRoomState(room);
}

async function handleSellHouse(room, tileId) {
  const tile = BOARD_TILES[tileId];
  const st = room.properties[tileId];
  if (!st || !canSellHouseOnTile(room, tile, st.owner)) return;

  const player = room.players.find(p => p.username === st.owner);
  if (!canLocalUserControlPlayer(player, room)) {
    showToast(`Only @${player.username} can sell buildings on their properties.`, 'amber');
    return;
  }
  const refund = Math.floor(tile.houseCost / 2);
  st.houses -= 1;
  player.money += refund;

  playSfx('cash');
  room.logs.unshift({
    time: Date.now(),
    text: `@${player.username} sold a building on ${tile.name} (+$${refund}).`
  });
  await saveRoomState(room);
}

async function handleToggleMortgage(room, tileId) {
  const tile = BOARD_TILES[tileId];
  const st = room.properties[tileId];
  if (!st || !st.owner) return;

  const player = room.players.find(p => p.username === st.owner);
  if (!player) return;
  if (!canLocalUserControlPlayer(player, room)) {
    showToast(`Only @${player.username} can mortgage or unmortgage their properties.`, 'amber');
    return;
  }

  if (!st.mortgaged) {
    if (colorGroupHasHouses(room, tile.group)) {
      showToast('Sell all houses in this color group before mortgaging any property in it.', 'rose');
      return;
    }
    const mortgageVal = Math.floor(tile.price / 2);
    st.mortgaged = true;
    player.money += mortgageVal;
    playSfx('cash');
    room.logs.unshift({
      time: Date.now(),
      text: `@${player.username} mortgaged ${tile.name} (+$${mortgageVal}).`
    });
  } else {
    const unmortgageCost = Math.ceil((tile.price / 2) * 1.1);
    if (player.money < unmortgageCost) {
      showToast(`Need $${unmortgageCost} to unmortgage ${tile.name}.`, 'rose');
      return;
    }
    player.money -= unmortgageCost;
    st.mortgaged = false;
    playSfx('buy');
    room.logs.unshift({
      time: Date.now(),
      text: `@${player.username} unmortgaged ${tile.name} (-$${unmortgageCost}).`
    });
  }
  await saveRoomState(room);
}

// ============================================================================
// 9. SIDEBARS & CLASSIC WHITE PAPER TITLE DEED INSPECTOR
// ============================================================================
function renderPlayerRoster(room) {
  const container = document.getElementById('gamePlayerRoster');
  if (!container) return;
  const activePlayer = (room.players || [])[room.turnIndex || 0] || {};

  container.innerHTML = (room.players || []).map((p) => {
    const isTurn = activePlayer && activePlayer.username === p.username && !p.bankrupt;
    const isDebtor = room.pendingDebt && room.pendingDebt.debtor === p.username;
    const ownedTiles = BOARD_TILES.filter(t => (room.properties || {})[t.id]?.owner === p.username);
    const tileName = (BOARD_TILES[p.position || 0] || {}).name || 'GO';
    const isFiltered = selectedPortfolioPlayerId === p.username;

    const swatchesHtml = ownedTiles.length > 0 ? `
      <div class="flex flex-wrap items-center gap-1 mt-2 pt-1.5 border-t border-slate-700/70">
        ${ownedTiles.map(t => {
          const st = room.properties[t.id];
          const grp = GROUP_COLORS[t.group] || { hex: '#64748b', text: '#ffffff' };
          const isMono = t.type === 'prop' && playerOwnsFullColorGroup(room, p.username, t.group);
          const houseLabel = st.houses === 5 ? 'H' : (st.houses > 0 ? String(st.houses) : (st.mortgaged ? 'M' : ''));
          const statusTip = st.mortgaged
            ? 'Mortgaged'
            : (st.houses === 5 ? 'Hotel' : st.houses > 0 ? `${st.houses} House(s)` : (isMono ? 'Full Monopoly' : 'Unimproved'));
          return `
            <button type="button" data-tile="${t.id}"
              class="prop-swatch ${isMono ? 'monopoly-swatch' : ''} ${st.mortgaged ? 'mortgaged-swatch' : ''}"
              style="background-color: ${grp.hex}; color: ${grp.text}"
              title="${t.name} ($${t.price}) — ${statusTip}">
              ${houseLabel}
            </button>
          `;
        }).join('')}
      </div>
    ` : '';

    return `
      <div class="p-2.5 rounded-lg border transition ${
        p.bankrupt
          ? 'bg-slate-900/40 border-slate-800 opacity-45'
          : isDebtor
          ? 'bg-red-950/50 border-red-500 shadow'
          : isTurn
          ? 'bg-slate-700 border-emerald-400 shadow'
          : isFiltered
          ? 'bg-slate-800 border-sky-400'
          : 'bg-slate-900 border-slate-700'
      }">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2.5 min-w-0 cursor-pointer btn-filter-player" data-player="${p.username}" title="Click to filter Owned Properties below">
            <div class="w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0"
              style="background:${p.color || '#fff'}30; border:2px solid ${p.color || '#fff'}">
              ${p.emoji || '👤'}
            </div>
            <div class="min-w-0">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="text-xs font-bold text-white truncate">${p.displayName || p.username}</span>
                <span class="text-[11px] text-emerald-400">@${p.username}</span>
                ${(p.jailFreeCards || 0) > 0 ? `<span class="text-[10px] px-1 rounded bg-sky-600/30 text-sky-300 font-bold" title="Get Out of Jail Free Cards">🎫${p.jailFreeCards}</span>` : ''}
              </div>
              <div class="text-[11px] text-slate-400 truncate">
                ${p.bankrupt ? 'Bankrupt' : `${tileName} • <span class="text-slate-200 font-semibold">${ownedTiles.length} deed${ownedTiles.length === 1 ? '' : 's'}</span>`}
                ${p.inJail ? ' • <span class="text-red-400 font-bold">In Jail</span>' : ''}
                ${isDebtor ? ' • <span class="text-red-300 font-bold">IN DEBT</span>' : ''}
              </div>
            </div>
          </div>

          <div class="text-right shrink-0">
            <div class="text-xs font-extrabold ${(p.money || 0) < 100 ? 'text-red-400' : 'text-emerald-400'}">
              $${p.money || 0}
            </div>
            ${!p.bankrupt ? `
              <button data-partner="${p.username}" class="btn-quick-trade text-[11px] text-amber-300 hover:underline font-semibold">
                Trade
              </button>
            ` : ''}
          </div>
        </div>
        ${swatchesHtml}
      </div>
    `;
  }).join('');

  container.querySelectorAll('.btn-quick-trade').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openTradeHubModal(allRoomsMap[currentRoomId] || room, btn.dataset.partner);
    });
  });

  container.querySelectorAll('.prop-swatch').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const latestRoom = allRoomsMap[currentRoomId] || room;
      selectedInspectTileId = parseInt(btn.dataset.tile, 10);
      renderMonopolyGrid(latestRoom);
      renderMobileSelectedTileBar(latestRoom);
      renderDeedInspector(latestRoom, selectedInspectTileId);
      if (!isDesktopViewport()) setMobileActiveTab('deed');
    });
  });

  container.querySelectorAll('.btn-filter-player').forEach(el => {
    el.addEventListener('click', () => {
      const latestRoom = allRoomsMap[currentRoomId] || room;
      const targetUser = el.dataset.player;
      selectedPortfolioPlayerId = selectedPortfolioPlayerId === targetUser ? '__ALL__' : targetUser;
      renderPlayerRoster(latestRoom);
      renderPortfolioSidebar(latestRoom);
    });
  });
}

function renderPortfolioSidebar(room) {
  const sel = document.getElementById('selectPortfolioPlayer');
  const listEl = document.getElementById('portfolioDeedList');
  if (!sel || !listEl) return;

  if (
    selectedPortfolioPlayerId !== '__ALL__' &&
    (!selectedPortfolioPlayerId || !(room.players || []).some(p => p.username === selectedPortfolioPlayerId))
  ) {
    selectedPortfolioPlayerId = '__ALL__';
  }

  const totalOwnedCount = BOARD_TILES.filter(t => (room.properties || {})[t.id]?.owner).length;

  sel.innerHTML = `
    <option value="__ALL__" ${selectedPortfolioPlayerId === '__ALL__' ? 'selected' : ''}>
      All Players (${totalOwnedCount} owned)
    </option>
    ${(room.players || []).map(p => {
      const cnt = BOARD_TILES.filter(t => (room.properties || {})[t.id]?.owner === p.username).length;
      return `
        <option value="${p.username}" ${p.username === selectedPortfolioPlayerId ? 'selected' : ''}>
          @${p.username} (${cnt})
        </option>
      `;
    }).join('')}
  `;

  sel.onchange = () => {
    const latestRoom = allRoomsMap[currentRoomId] || room;
    selectedPortfolioPlayerId = sel.value;
    renderPlayerRoster(latestRoom);
    renderPortfolioSidebar(latestRoom);
  };

  const renderJailCardBanner = (count) => {
    if (!count || count <= 0) return '';
    return `
      <div class="p-2 rounded-lg bg-blue-900/40 border border-blue-500 flex items-center justify-between shadow-sm">
        <div class="flex items-center gap-2">
          <span class="text-base">🎫</span>
          <div>
            <div class="text-[11px] font-extrabold text-blue-100 uppercase tracking-wide">Get Out of Jail Free</div>
            <div class="text-[10px] text-blue-300 font-semibold">Special Deck Card</div>
          </div>
        </div>
        <span class="text-xs font-extrabold text-white bg-blue-600 px-2 py-0.5 rounded-md">x${count}</span>
      </div>
    `;
  };

  const renderTileRow = (t, ownerObj) => {
    const st = room.properties[t.id];
    const grp = GROUP_COLORS[t.group] || { hex: '#64748b' };
    const isMono = t.type === 'prop' && playerOwnsFullColorGroup(room, ownerObj.username, t.group);
    const isSelected = selectedInspectTileId === t.id;
    const canManage = canLocalUserControlPlayer(ownerObj, room);
    const hasGroupHouses = colorGroupHasHouses(room, t.group);
    const unmortCost = Math.ceil((t.price / 2) * 1.1);
    const canQuickMort = canManage && !st.mortgaged && !hasGroupHouses;
    const canQuickUnmort = canManage && st.mortgaged && ownerObj.money >= unmortCost;

    return `
      <div data-tile="${t.id}" class="portfolio-item p-2 rounded-lg bg-slate-900 hover:bg-slate-700/90 border ${isSelected ? 'border-sky-400' : 'border-slate-700'} cursor-pointer flex items-center justify-between gap-2 transition">
        <div class="flex items-center gap-2 min-w-0">
          <span class="w-3.5 h-6 rounded-sm border border-black/50 shrink-0 ${st.mortgaged ? 'opacity-50' : ''}" style="background:${grp.hex}"></span>
          <div class="min-w-0">
            <div class="flex items-center gap-1.5">
              <span class="text-xs font-bold text-white truncate">${t.name}</span>
              ${isMono ? '<span class="text-[9px] px-1 rounded bg-amber-400/20 text-amber-300 border border-amber-400/40 font-bold shrink-0">SET</span>' : ''}
            </div>
            <div class="text-[10px] text-slate-400 flex items-center gap-1.5">
              ${st.mortgaged
                ? '<span class="text-red-400 font-bold">MORTGAGED</span>'
                : (st.houses === 5
                  ? '<span class="text-red-400 font-bold">🏨 Hotel</span>'
                  : st.houses > 0
                  ? `<span class="text-emerald-400 font-bold">🏠 ×${st.houses}</span>`
                  : '<span>Unimproved</span>')}
              <span>• $${t.price}</span>
            </div>
          </div>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          ${canQuickMort ? `
            <button type="button" data-mort-tile="${t.id}" class="btn-sidebar-mort text-[10px] px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-600 border border-slate-600 text-slate-200 font-bold" title="Mortgage for +$${Math.floor(t.price / 2)}">
              +$${Math.floor(t.price / 2)}
            </button>
          ` : ''}
          ${canQuickUnmort ? `
            <button type="button" data-mort-tile="${t.id}" class="btn-sidebar-mort text-[10px] px-1.5 py-0.5 rounded bg-emerald-800/60 hover:bg-emerald-700 border border-emerald-500/40 text-emerald-200 font-bold" title="Unmortgage for -$${unmortCost}">
              Unm
            </button>
          ` : ''}
        </div>
      </div>
    `;
  };

  if (selectedPortfolioPlayerId === '__ALL__') {
    const ownersWithAssets = (room.players || [])
      .map(p => ({
        player: p,
        tiles: BOARD_TILES.filter(t => (room.properties || {})[t.id]?.owner === p.username),
        jailCards: p.jailFreeCards || 0
      }))
      .filter(entry => entry.tiles.length > 0 || entry.jailCards > 0);

    if (ownersWithAssets.length === 0) {
      listEl.innerHTML = `<div class="text-xs text-slate-400 text-center py-4">No properties or cards owned by any player yet.</div>`;
      return;
    }

    listEl.innerHTML = ownersWithAssets.map(({ player, tiles, jailCards }) => `
      <div class="space-y-1.5">
        <div class="flex items-center justify-between px-2 py-1 rounded bg-slate-900/90 border border-slate-700/80">
          <div class="flex items-center gap-1.5 min-w-0">
            <span class="w-3 h-3 rounded-full shrink-0 border border-white/40" style="background:${player.color || '#fff'}"></span>
            <span class="text-xs font-bold text-white truncate">${player.emoji || '👤'} @${player.username}</span>
            <span class="text-[10px] text-slate-400">(${tiles.length})</span>
          </div>
          <span class="text-[11px] font-bold ${(player.money || 0) < 100 ? 'text-red-400' : 'text-emerald-400'}">$${player.money || 0}</span>
        </div>
        <div class="space-y-1 pl-1">
          ${renderJailCardBanner(jailCards)}
          ${tiles.map(t => renderTileRow(t, player)).join('')}
        </div>
      </div>
    `).join('');
  } else {
    const ownerObj = (room.players || []).find(p => p.username === selectedPortfolioPlayerId);
    const ownedTiles = BOARD_TILES.filter(t => (room.properties || {})[t.id]?.owner === selectedPortfolioPlayerId);
    const jailCards = ownerObj ? (ownerObj.jailFreeCards || 0) : 0;

    if (!ownerObj || (ownedTiles.length === 0 && jailCards === 0)) {
      listEl.innerHTML = `<div class="text-xs text-slate-400 text-center py-4">No properties or cards owned yet by @${selectedPortfolioPlayerId}.</div>`;
      return;
    }

    listEl.innerHTML = renderJailCardBanner(jailCards) + ownedTiles.map(t => renderTileRow(t, ownerObj)).join('');
  }

  listEl.querySelectorAll('.portfolio-item').forEach(el => {
    el.addEventListener('click', () => {
      const latestRoom = allRoomsMap[currentRoomId] || room;
      selectedInspectTileId = parseInt(el.dataset.tile, 10);
      renderMonopolyGrid(latestRoom);
      renderMobileSelectedTileBar(latestRoom);
      renderDeedInspector(latestRoom, selectedInspectTileId);
      if (!isDesktopViewport()) setMobileActiveTab('deed');
    });
  });

  listEl.querySelectorAll('.btn-sidebar-mort').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      handleToggleMortgage(allRoomsMap[currentRoomId] || room, parseInt(btn.dataset.mortTile, 10));
    });
  });
}

function renderDeedInspector(room, tileId) {
  const card = document.getElementById('deedInspectorCard');
  if (!card) return;
  const tile = BOARD_TILES[tileId] || BOARD_TILES[0];
  const st = (room.properties || {})[tile.id] || null;
  const owner = st && st.owner ? (room.players || []).find(p => p.username === st.owner) : null;
  const grp = tile.group ? GROUP_COLORS[tile.group] : null;

  if (tile.type !== 'prop' && tile.type !== 'transit' && tile.type !== 'utility') {
    card.innerHTML = `
      <div class="bg-white text-slate-900 border-2 border-slate-900 rounded-lg p-4 text-center space-y-1.5">
        <div class="text-3xl">${tile.icon || '🎲'}</div>
        <h3 class="text-base font-extrabold">${tile.name}</h3>
        <p class="text-xs text-slate-600">${tile.sub || 'Click any property space on the board to view its Title Deed card.'}</p>
      </div>
    `;
    return;
  }

  let rentTableHtml = '';
  if (tile.type === 'prop') {
    rentTableHtml = `
      <div class="space-y-1 text-xs my-3 text-slate-800">
        <div class="flex justify-between"><span>RENT</span><span class="font-bold">$${tile.rent[0]}</span></div>
        <div class="flex justify-between"><span>Rent with color set</span><span class="font-bold">$${tile.rent[0] * 2}</span></div>
        <div class="flex justify-between"><span>With 1 House</span><span>$${tile.rent[1]}</span></div>
        <div class="flex justify-between"><span>With 2 Houses</span><span>$${tile.rent[2]}</span></div>
        <div class="flex justify-between"><span>With 3 Houses</span><span>$${tile.rent[3]}</span></div>
        <div class="flex justify-between"><span>With 4 Houses</span><span>$${tile.rent[4]}</span></div>
        <div class="flex justify-between font-bold border-t border-slate-300 pt-1"><span>With HOTEL</span><span>$${tile.rent[5]}</span></div>
        <div class="flex justify-between text-[11px] text-slate-600 pt-1">
          <span>Houses cost $${tile.houseCost} each</span>
          <span>Mortgage $${Math.floor(tile.price / 2)}</span>
        </div>
      </div>
    `;
  } else if (tile.type === 'transit') {
    rentTableHtml = `
      <div class="space-y-1 text-xs my-3 text-slate-800">
        <div class="flex justify-between"><span>Rent (1 Station)</span><span class="font-bold">$25</span></div>
        <div class="flex justify-between"><span>If 2 Stations are owned</span><span class="font-bold">$50</span></div>
        <div class="flex justify-between"><span>If 3 Stations are owned</span><span class="font-bold">$100</span></div>
        <div class="flex justify-between font-bold"><span>If 4 Stations are owned</span><span>$200</span></div>
        <div class="flex justify-between text-[11px] text-slate-600 pt-1">
          <span>Mortgage value</span>
          <span>$${Math.floor(tile.price / 2)}</span>
        </div>
      </div>
    `;
  } else if (tile.type === 'utility') {
    rentTableHtml = `
      <div class="space-y-1.5 text-xs my-3 text-slate-800">
        <p>If one Utility is owned, rent is <strong>4 times</strong> amount shown on dice.</p>
        <p>If both Utilities are owned, rent is <strong>10 times</strong> amount shown on dice.</p>
        <div class="flex justify-between text-[11px] text-slate-600 pt-1">
          <span>Mortgage value</span>
          <span>$${Math.floor(tile.price / 2)}</span>
        </div>
      </div>
    `;
  }

  let manageControlsHtml = '';
  if (owner) {
    const canManage = canLocalUserControlPlayer(owner, room);
    const hasGroupHouses = colorGroupHasHouses(room, tile.group);
    const canBuild = canManage && canBuildHouseOnTile(room, tile, owner.username);
    const canSell = canManage && canSellHouseOnTile(room, tile, owner.username);
    const unmortCost = Math.ceil((tile.price / 2) * 1.1);
    const canMortgage = canManage && (!st.mortgaged ? !hasGroupHouses : owner.money >= unmortCost);
    const canTradeDeed = !hasGroupHouses;

    manageControlsHtml = `
      <div class="space-y-2 pt-2 border-t border-slate-300 text-slate-900">
        <div class="flex items-center justify-between text-xs">
          <span class="text-slate-600">Owner:</span>
          <span class="font-bold flex items-center gap-1 ${canManage ? 'text-emerald-800' : ''}">
            <span class="w-2.5 h-2.5 rounded-full inline-block border border-black/40" style="background:${owner.color || '#fff'}"></span>
            ${owner.emoji || '👤'} @${owner.username}${myAccount && owner.username === myAccount.username ? ' (You)' : ''}
          </span>
        </div>
        ${canManage ? `
          <div class="grid grid-cols-2 gap-2">
            ${tile.type === 'prop' ? `
              <button id="btnInspectorBuild" ${!canBuild ? 'disabled' : ''} class="px-2.5 py-1.5 rounded bg-emerald-700 hover:bg-emerald-600 disabled:opacity-30 text-white font-bold text-xs transition">
                + House ($${tile.houseCost})
              </button>
              <button id="btnInspectorSell" ${!canSell ? 'disabled' : ''} class="px-2.5 py-1.5 rounded bg-amber-600 hover:bg-amber-500 disabled:opacity-30 text-white font-bold text-xs transition">
                - Sell (+$${Math.floor(tile.houseCost / 2)})
              </button>
            ` : ''}
          </div>
          <button id="btnInspectorMortgage" ${!canMortgage ? 'disabled' : ''} class="w-full py-1.5 rounded font-bold text-xs border border-slate-400 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 transition">
            ${st.mortgaged
              ? `Unmortgage (-$${unmortCost})`
              : (hasGroupHouses ? 'Sell group houses before mortgaging' : `Mortgage to Bank (+$${Math.floor(tile.price / 2)})`)}
          </button>
          <button id="btnInspectorSellTrade" ${!canTradeDeed ? 'disabled' : ''} class="w-full py-1.5 rounded font-bold text-xs bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white transition">
            ${canTradeDeed ? 'Sell / Trade to Another Player' : 'Sell group houses before trading'}
          </button>
        ` : `
          <button id="btnInspectorOfferTrade" ${!canTradeDeed ? 'disabled' : ''} class="w-full py-1.5 rounded font-bold text-xs bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 transition">
            ${canTradeDeed ? `Offer Trade to @${owner.username}` : 'Cannot trade while group has houses'}
          </button>
        `}
      </div>
    `;
  } else {
    manageControlsHtml = `
      <div class="text-center py-1.5 px-3 rounded bg-slate-100 border border-slate-300 text-xs text-slate-700">
        Unowned — Price: <strong>$${tile.price}</strong>
      </div>
    `;
  }

  card.innerHTML = `
    <div class="bg-white text-slate-900 border-2 border-slate-900 rounded-lg p-3 shadow">
      <div class="rounded border-2 border-slate-900 p-2.5 text-center" style="background-color: ${grp ? grp.hex : '#334155'}; color: ${grp ? grp.text : '#ffffff'}">
        <div class="text-[10px] uppercase tracking-wider font-bold opacity-90">Title Deed</div>
        <h3 class="text-base font-extrabold mt-0.5">${tile.name}</h3>
        ${st && st.mortgaged ? '<div class="text-[10px] font-extrabold uppercase mt-0.5 bg-red-600 text-white inline-block px-2 py-0.5 rounded">Mortgaged</div>' : ''}
      </div>
      ${rentTableHtml}
      ${manageControlsHtml}
    </div>
  `;

  const bBuild = document.getElementById('btnInspectorBuild');
  if (bBuild) bBuild.addEventListener('click', () => handleBuildHouse(allRoomsMap[currentRoomId] || room, tile.id));

  const bSell = document.getElementById('btnInspectorSell');
  if (bSell) bSell.addEventListener('click', () => handleSellHouse(allRoomsMap[currentRoomId] || room, tile.id));

  const bMort = document.getElementById('btnInspectorMortgage');
  if (bMort) bMort.addEventListener('click', () => handleToggleMortgage(allRoomsMap[currentRoomId] || room, tile.id));

  const bSellTrade = document.getElementById('btnInspectorSellTrade');
  if (bSellTrade && owner) {
    bSellTrade.addEventListener('click', () => openTradeHubModal(allRoomsMap[currentRoomId] || room, null, { fromUser: owner.username, preselectOfferPropId: tile.id }));
  }

  const bOfferTrade = document.getElementById('btnInspectorOfferTrade');
  if (bOfferTrade && owner) {
    bOfferTrade.addEventListener('click', () => openTradeHubModal(allRoomsMap[currentRoomId] || room, owner.username, { preselectRequestPropId: tile.id }));
  }
}

function renderActivityLog(room) {
  const counter = document.getElementById('logTurnCounter');
  if (counter) counter.textContent = `Turn #${room.turnNumber || 1}`;

  const logEl = document.getElementById('gameActivityLog');
  if (!logEl) return;
  const logs = room.logs || [];

  logEl.innerHTML = logs.map((item, i) => `
    <div class="p-2 rounded ${i === 0 ? 'bg-slate-700 text-white font-semibold' : 'bg-slate-900/70 text-slate-300'}">
      ${item.text}
    </div>
  `).join('');
}

// ============================================================================
// 10. PLAYER-TO-PLAYER TRADING & LIVE AUCTION FLOATING PANELS
// ============================================================================
function renderTradeHubPropertyLists(room, preselectOfferId = null, preselectRequestId = null, preserveChecked = false) {
  const selFrom = document.getElementById('selectTradeFromPlayer');
  const selTo = document.getElementById('selectTradeToPlayer');
  const fromUser = selFrom.value;
  const toUser = selTo.value;
  const fromObj = room.players.find(p => p.username === fromUser);
  const toObj = room.players.find(p => p.username === toUser);

  const prevOfferChecked = preserveChecked
    ? new Set(Array.from(document.querySelectorAll('.chk-offer-prop:checked')).map(el => parseInt(el.value, 10)))
    : new Set(preselectOfferId !== null ? [preselectOfferId] : []);
  const prevReqChecked = preserveChecked
    ? new Set(Array.from(document.querySelectorAll('.chk-req-prop:checked')).map(el => parseInt(el.value, 10)))
    : new Set(preselectRequestId !== null ? [preselectRequestId] : []);

  const fromCash = fromObj ? fromObj.money : 0;
  const toCash = toObj ? toObj.money : 0;
  const fromCards = fromObj ? (fromObj.jailFreeCards || 0) : 0;
  const toCards = toObj ? (toObj.jailFreeCards || 0) : 0;

  document.getElementById('tradeFromMaxCash').textContent = `$${fromCash}`;
  document.getElementById('tradeToMaxCash').textContent = `$${toCash}`;
  document.getElementById('tradeFromMaxCards').textContent = String(fromCards);
  document.getElementById('tradeToMaxCards').textContent = String(toCards);

  const inOfferCash = document.getElementById('inputTradeOfferCash');
  const inReqCash = document.getElementById('inputTradeRequestCash');
  const inOfferCards = document.getElementById('inputTradeOfferCards');
  const inReqCards = document.getElementById('inputTradeRequestCards');

  inOfferCash.min = 0; inOfferCash.max = fromCash;
  inReqCash.min = 0; inReqCash.max = toCash;
  inOfferCards.min = 0; inOfferCards.max = Math.min(2, fromCards);
  inReqCards.min = 0; inReqCards.max = Math.min(2, toCards);

  if (!preserveChecked) {
    inOfferCash.value = '0';
    inReqCash.value = '0';
    inOfferCards.value = '0';
    inReqCards.value = '0';
  }

  inOfferCash.oninput = () => {
    const val = parseInt(inOfferCash.value, 10) || 0;
    if (val < 0) inOfferCash.value = 0;
    if (val > fromCash) inOfferCash.value = fromCash;
  };
  inReqCash.oninput = () => {
    const val = parseInt(inReqCash.value, 10) || 0;
    if (val < 0) inReqCash.value = 0;
    if (val > toCash) inReqCash.value = toCash;
  };
  inOfferCards.oninput = () => {
    const val = parseInt(inOfferCards.value, 10) || 0;
    if (val < 0) inOfferCards.value = 0;
    if (val > Math.min(2, fromCards)) inOfferCards.value = Math.min(2, fromCards);
  };
  inReqCards.oninput = () => {
    const val = parseInt(inReqCards.value, 10) || 0;
    if (val < 0) inReqCards.value = 0;
    if (val > Math.min(2, toCards)) inReqCards.value = Math.min(2, toCards);
  };

  const fromProps = BOARD_TILES.filter(t => (room.properties || {})[t.id]?.owner === fromUser);
  const toProps = BOARD_TILES.filter(t => (room.properties || {})[t.id]?.owner === toUser);

  const renderPropList = (tiles, cls, checkedSet) => {
    if (tiles.length === 0) return `<div class="text-xs text-slate-400 py-2">No properties owned.</div>`;
    return tiles.map(t => {
      const st = room.properties[t.id];
      const grp = GROUP_COLORS[t.group] || { hex: '#64748b' };
      const blockedByHouses = colorGroupHasHouses(room, t.group);
      const isChecked = !blockedByHouses && checkedSet.has(t.id);
      return `
        <label class="flex items-center justify-between p-2 rounded border text-xs ${
          blockedByHouses
            ? 'bg-slate-800/40 border-slate-800 opacity-50 cursor-not-allowed'
            : 'bg-slate-800 hover:bg-slate-700 border-slate-700 cursor-pointer'
        }">
          <div class="flex items-center gap-2 min-w-0">
            <input type="checkbox" value="${t.id}" class="${cls} accent-emerald-500" ${blockedByHouses ? 'disabled' : ''} ${isChecked ? 'checked' : ''} />
            <span class="w-3 h-4 rounded-sm border border-black/40 shrink-0" style="background:${grp.hex}"></span>
            <div class="min-w-0">
              <div class="font-semibold text-white truncate">${t.name}</div>
              ${blockedByHouses
                ? '<div class="text-[10px] text-amber-300">Sell houses in group first</div>'
                : (st.mortgaged ? '<div class="text-[10px] text-red-400 font-bold">MORTGAGED</div>' : '')}
            </div>
          </div>
          <span class="text-slate-300 shrink-0 ml-2">$${t.price}</span>
        </label>
      `;
    }).join('');
  };

  document.getElementById('listTradeOfferProps').innerHTML = renderPropList(fromProps, 'chk-offer-prop', prevOfferChecked);
  document.getElementById('listTradeRequestProps').innerHTML = renderPropList(toProps, 'chk-req-prop', prevReqChecked);
}

function refreshOpenTradeHubIfVisible(room) {
  const modal = document.getElementById('modalTradeHub');
  if (!modal || modal.classList.contains('hidden')) return;
  const activePlayers = (room.players || []).filter(p => !p.bankrupt);
  if (activePlayers.length < 2) {
    modal.classList.add('hidden');
    return;
  }

  const selFrom = document.getElementById('selectTradeFromPlayer');
  const selTo = document.getElementById('selectTradeToPlayer');
  const curFrom = selFrom.value;
  const curTo = selTo.value;

  const controllablePlayers = activePlayers.filter(p => canLocalUserControlPlayer(p, room));
  const fromPool = controllablePlayers.length > 0 ? controllablePlayers : activePlayers;

  selFrom.innerHTML = fromPool.map(p => `<option value="${p.username}" ${p.username === curFrom ? 'selected' : ''}>@${p.username} ($${p.money})</option>`).join('');
  selFrom.disabled = fromPool.length <= 1;

  const toPool = activePlayers.filter(p => p.username !== selFrom.value);
  selTo.innerHTML = toPool.map(p => `<option value="${p.username}" ${p.username === curTo ? 'selected' : ''}>@${p.username} ($${p.money})</option>`).join('');

  renderTradeHubPropertyLists(room, null, null, true);
}

function openTradeHubModal(room, defaultPartnerUsername = null, options = {}) {
  const modal = document.getElementById('modalTradeHub');
  const activePlayers = (room.players || []).filter(p => !p.bankrupt);
  if (activePlayers.length < 2) return;

  const controllablePlayers = activePlayers.filter(p => canLocalUserControlPlayer(p, room));
  if (myAccount && controllablePlayers.length === 0) {
    showToast('Spectators cannot propose trades.', 'rose');
    return;
  }

  const selFrom = document.getElementById('selectTradeFromPlayer');
  const selTo = document.getElementById('selectTradeToPlayer');
  const fromPool = controllablePlayers.length > 0 ? controllablePlayers : activePlayers;

  const defaultFrom = options.fromUser && fromPool.some(p => p.username === options.fromUser)
    ? options.fromUser
    : (myAccount && fromPool.some(p => p.username === myAccount.username) ? myAccount.username : fromPool[0].username);

  selFrom.innerHTML = fromPool.map(p => `<option value="${p.username}" ${p.username === defaultFrom ? 'selected' : ''}>@${p.username} ($${p.money})</option>`).join('');
  selFrom.disabled = fromPool.length <= 1;

  const rebuildToOptions = (preferredTo) => {
    const latestRoom = allRoomsMap[currentRoomId] || room;
    const latestActive = (latestRoom.players || []).filter(p => !p.bankrupt && p.username !== selFrom.value);
    const chosenTo = preferredTo && latestActive.some(p => p.username === preferredTo)
      ? preferredTo
      : (latestActive[0]?.username || '');
    selTo.innerHTML = latestActive.map(p => `<option value="${p.username}" ${p.username === chosenTo ? 'selected' : ''}>@${p.username} ($${p.money})</option>`).join('');
  };

  rebuildToOptions(defaultPartnerUsername);

  selFrom.onchange = () => {
    const latestRoom = allRoomsMap[currentRoomId] || room;
    rebuildToOptions(selTo.value);
    renderTradeHubPropertyLists(latestRoom, null, null, false);
  };
  selTo.onchange = () => {
    const latestRoom = allRoomsMap[currentRoomId] || room;
    renderTradeHubPropertyLists(latestRoom, null, null, false);
  };

  renderTradeHubPropertyLists(
    room,
    options.preselectOfferPropId ?? null,
    options.preselectRequestPropId ?? null,
    false
  );

  document.getElementById('tradeModalError').classList.add('hidden');
  resetPanelPosition(document.getElementById('panelTradeHub'));
  setTradeHubMinimized(false);
  modal.classList.remove('hidden');
}

async function submitTradeProposal() {
  if (!currentRoomId || !allRoomsMap[currentRoomId]) return;
  const room = allRoomsMap[currentRoomId];
  const fromUser = document.getElementById('selectTradeFromPlayer').value;
  const toUser = document.getElementById('selectTradeToPlayer').value;
  const errBox = document.getElementById('tradeModalError');

  if (fromUser === toUser) {
    errBox.textContent = 'Select two different players to trade.';
    errBox.classList.remove('hidden');
    return;
  }

  const fromPlayer = room.players.find(p => p.username === fromUser && !p.bankrupt);
  const toPlayer = room.players.find(p => p.username === toUser && !p.bankrupt);
  if (!fromPlayer || !toPlayer) {
    errBox.textContent = 'Both players must be active in the game.';
    errBox.classList.remove('hidden');
    return;
  }

  const rawOfferCash = parseInt(document.getElementById('inputTradeOfferCash').value, 10);
  const rawReqCash = parseInt(document.getElementById('inputTradeRequestCash').value, 10);
  const rawOfferCards = parseInt(document.getElementById('inputTradeOfferCards').value, 10);
  const rawReqCards = parseInt(document.getElementById('inputTradeRequestCards').value, 10);

  const offerCash = isNaN(rawOfferCash) ? 0 : rawOfferCash;
  const requestCash = isNaN(rawReqCash) ? 0 : rawReqCash;
  const offerCards = isNaN(rawOfferCards) ? 0 : rawOfferCards;
  const requestCards = isNaN(rawReqCards) ? 0 : rawReqCards;

  if (offerCash < 0 || requestCash < 0 || offerCash > fromPlayer.money || requestCash > toPlayer.money) {
    errBox.textContent = 'Invalid number error: Cash amount exceeds player balance or is invalid.';
    errBox.classList.remove('hidden');
    return;
  }

  const fromCards = fromPlayer.jailFreeCards || 0;
  const toCards = toPlayer.jailFreeCards || 0;

  if (offerCards < 0 || offerCards > 2 || offerCards > fromCards || requestCards < 0 || requestCards > 2 || requestCards > toCards) {
    errBox.textContent = 'Invalid number error: Get Out of Jail Free card count is invalid.';
    errBox.classList.remove('hidden');
    return;
  }

  const offerProps = Array.from(document.querySelectorAll('.chk-offer-prop:checked')).map(el => parseInt(el.value, 10));
  const requestProps = Array.from(document.querySelectorAll('.chk-req-prop:checked')).map(el => parseInt(el.value, 10));

  const hasInvalidProp = [...offerProps, ...requestProps].some(tid => {
    const t = BOARD_TILES[tid];
    return !t || colorGroupHasHouses(room, t.group);
  });
  if (hasInvalidProp) {
    errBox.textContent = 'Cannot trade properties whose color group still has houses. Sell houses first.';
    errBox.classList.remove('hidden');
    return;
  }

  if (offerCash === 0 && requestCash === 0 && offerProps.length === 0 && requestProps.length === 0 && offerCards === 0 && requestCards === 0) {
    errBox.textContent = 'Select at least one item to trade.';
    errBox.classList.remove('hidden');
    return;
  }

  room.activeTrade = {
    id: 'tr_' + Date.now(),
    from: fromUser,
    to: toUser,
    offerCash,
    requestCash,
    offerCards,
    requestCards,
    offerProps,
    requestProps
  };

  room.logs.unshift({
    time: Date.now(),
    text: `@${fromUser} proposed a trade with @${toUser}.`
  });

  document.getElementById('modalTradeHub').classList.add('hidden');
  playSfx('trade');
  await saveRoomState(room);
}

async function executeAcceptActiveTrade(room) {
  const tr = room.activeTrade;
  if (!tr) return;

  const fromP = room.players.find(p => p.username === tr.from && !p.bankrupt);
  const toP = room.players.find(p => p.username === tr.to && !p.bankrupt);
  if (!fromP || !toP) {
    room.activeTrade = null;
    await saveRoomState(room);
    return;
  }

  if (fromP.money < (tr.offerCash || 0) || toP.money < (tr.requestCash || 0)) {
    showToast('Trade cannot be completed: one player no longer has enough cash.', 'rose');
    return;
  }
  if ((fromP.jailFreeCards || 0) < (tr.offerCards || 0) || (toP.jailFreeCards || 0) < (tr.requestCards || 0)) {
    showToast('Trade cannot be completed: Jail Free card count changed.', 'rose');
    return;
  }
  const offerValid = (tr.offerProps || []).every(tid => {
    const t = BOARD_TILES[tid];
    return t && room.properties[tid]?.owner === fromP.username && !colorGroupHasHouses(room, t.group);
  });
  const reqValid = (tr.requestProps || []).every(tid => {
    const t = BOARD_TILES[tid];
    return t && room.properties[tid]?.owner === toP.username && !colorGroupHasHouses(room, t.group);
  });
  if (!offerValid || !reqValid) {
    showToast('Trade cannot be completed: property ownership or houses changed.', 'rose');
    return;
  }

  fromP.money = fromP.money - (tr.offerCash || 0) + (tr.requestCash || 0);
  toP.money = toP.money - (tr.requestCash || 0) + (tr.offerCash || 0);

  ensureDecksInitialized(room);
  const movedFromTo = (fromP.jailFreeDecks || []).splice(0, tr.offerCards || 0);
  const movedToFrom = (toP.jailFreeDecks || []).splice(0, tr.requestCards || 0);
  fromP.jailFreeDecks.push(...movedToFrom);
  toP.jailFreeDecks.push(...movedFromTo);
  fromP.jailFreeCards = fromP.jailFreeDecks.length;
  toP.jailFreeCards = toP.jailFreeDecks.length;

  (tr.offerProps || []).forEach(tid => {
    room.properties[tid].owner = toP.username;
  });
  (tr.requestProps || []).forEach(tid => {
    room.properties[tid].owner = fromP.username;
  });

  room.logs.unshift({
    time: Date.now(),
    text: `Trade completed between @${fromP.username} and @${toP.username}!`
  });
  room.activeTrade = null;
  playSfx('trade');
  showToast('Trade accepted!', 'emerald');
  await saveRoomState(room);
}

async function executeDeclineActiveTrade(room, wasCancelled = false) {
  const tr = room.activeTrade;
  if (!tr) return;
  room.logs.unshift({
    time: Date.now(),
    text: wasCancelled
      ? `@${tr.from} cancelled the trade offer to @${tr.to}.`
      : `Trade between @${tr.from} and @${tr.to} was declined.`
  });
  room.activeTrade = null;
  await saveRoomState(room);
}

function syncTradeAndAuctionModals(room) {
  const tradeModal = document.getElementById('modalIncomingTrade');
  if (room.activeTrade) {
    const tr = room.activeTrade;
    const fromObj = (room.players || []).find(p => p.username === tr.from);
    const toObj = (room.players || []).find(p => p.username === tr.to);
    const canRespond = canLocalUserControlPlayer(toObj, room);
    const canCancel = canLocalUserControlPlayer(fromObj, room);

    const isNewTrade = tr.id !== lastTradeIdSeen;
    if (isNewTrade) {
      lastTradeIdSeen = tr.id;
      resetPanelPosition(document.getElementById('panelIncomingTrade'));
      // Expand automatically for recipient/sender; keep compact pill for spectators
      setIncomingTradeMinimized(!(canRespond || canCancel));
    }

    tradeModal.classList.remove('hidden');
    document.getElementById('incomingTradeSubtitle').textContent = `@${tr.from} ⇄ @${tr.to}`;

    const formatProps = (ids) => {
      if (!ids || ids.length === 0) return '<div class="text-slate-400 text-xs">No properties</div>';
      return ids.map(id => {
        const t = BOARD_TILES[id];
        const st = (room.properties || {})[id];
        const grp = GROUP_COLORS[t.group] || { hex: '#64748b' };
        return `
          <button type="button" data-trade-inspect="${id}" class="btn-trade-inspect w-full text-left flex items-center justify-between gap-1.5 text-xs text-white font-semibold hover:bg-slate-800 px-1.5 py-1 rounded transition">
            <span class="flex items-center gap-1.5 min-w-0">
              <span class="w-2.5 h-3.5 rounded-sm shrink-0 border border-black/40" style="background:${grp.hex}"></span>
              <span class="truncate">${t.name}</span>
            </span>
            <span class="text-[10px] shrink-0 ${st?.mortgaged ? 'text-red-400 font-bold' : 'text-slate-400'}">${st?.mortgaged ? 'MORT' : '$' + t.price}</span>
          </button>
        `;
      }).join('');
    };

    document.getElementById('incomingTradeBody').innerHTML = `
      <div class="p-3 rounded-lg bg-slate-900 border border-slate-700 space-y-1.5">
        <div class="text-xs font-bold text-emerald-400">@${tr.from} Offers:</div>
        <div class="text-sm font-bold text-white">$${tr.offerCash || 0} Cash</div>
        ${(tr.offerCards || 0) > 0 ? `<div class="text-xs font-extrabold text-blue-300 bg-blue-900/30 p-1.5 rounded border border-blue-500/50">🎫 ${tr.offerCards}x Get Out of Jail Free Card</div>` : ''}
        <div class="space-y-0.5 pt-1 border-t border-slate-800">${formatProps(tr.offerProps)}</div>
      </div>
      <div class="p-3 rounded-lg bg-slate-900 border border-slate-700 space-y-1.5">
        <div class="text-xs font-bold text-sky-400">@${tr.to} Gives:</div>
        <div class="text-sm font-bold text-white">$${tr.requestCash || 0} Cash</div>
        ${(tr.requestCards || 0) > 0 ? `<div class="text-xs font-extrabold text-blue-300 bg-blue-900/30 p-1.5 rounded border border-blue-500/50">🎫 ${tr.requestCards}x Get Out of Jail Free Card</div>` : ''}
        <div class="space-y-0.5 pt-1 border-t border-slate-800">${formatProps(tr.requestProps)}</div>
      </div>
    `;

    document.getElementById('incomingTradeBody').querySelectorAll('.btn-trade-inspect').forEach(btn => {
      btn.addEventListener('click', () => {
        const latestRoom = allRoomsMap[currentRoomId] || room;
        selectedInspectTileId = parseInt(btn.dataset.tradeInspect, 10);
        renderMonopolyGrid(latestRoom);
        renderMobileSelectedTileBar(latestRoom);
        renderDeedInspector(latestRoom, selectedInspectTileId);
        if (!isDesktopViewport()) {
          setIncomingTradeMinimized(true);
          setMobileActiveTab('deed');
        }
      });
    });

    const actionsEl = document.getElementById('incomingTradeActions');
    if (canRespond) {
      actionsEl.innerHTML = `
        <button id="btnDeclineTradeOffer" type="button" class="px-4 py-2 rounded-lg bg-red-600/20 hover:bg-red-600/30 text-red-300 border border-red-500/40 font-bold text-xs">
          Decline
        </button>
        <button id="btnAcceptTradeOffer" type="button" class="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow">
          Accept Trade
        </button>
      `;
      document.getElementById('btnAcceptTradeOffer').onclick = () => executeAcceptActiveTrade(allRoomsMap[currentRoomId] || room);
      document.getElementById('btnDeclineTradeOffer').onclick = () => executeDeclineActiveTrade(allRoomsMap[currentRoomId] || room, false);
    } else if (canCancel) {
      actionsEl.innerHTML = `
        <span class="text-xs text-slate-300 mr-auto">Waiting for <strong class="text-amber-300">@${tr.to}</strong> to respond...</span>
        <button id="btnCancelTradeOffer" type="button" class="px-4 py-2 rounded-lg bg-red-600/20 hover:bg-red-600/30 text-red-300 border border-red-500/40 font-bold text-xs">
          Cancel Offer
        </button>
      `;
      document.getElementById('btnCancelTradeOffer').onclick = () => executeDeclineActiveTrade(allRoomsMap[currentRoomId] || room, true);
    } else {
      actionsEl.innerHTML = `
        <span class="text-xs text-slate-400">Waiting for @${tr.to} to accept or decline this trade.</span>
      `;
    }
  } else {
    lastTradeIdSeen = null;
    tradeModal.classList.add('hidden');
  }

  const auctionModal = document.getElementById('modalAuction');
  if (globalAuctionInterval) {
    clearInterval(globalAuctionInterval);
    globalAuctionInterval = null;
  }

  if (room.activeAuction) {
    const auc = room.activeAuction;
    const tile = BOARD_TILES[auc.tileId];
    const aucKey = auc.id || `tile_${auc.tileId}`;
    if (aucKey !== lastAuctionKeySeen) {
      lastAuctionKeySeen = aucKey;
      resetPanelPosition(document.getElementById('panelAuction'));
      setAuctionMinimized(false);
    }

    const passedList = Array.isArray(auc.passedPlayers) ? auc.passedPlayers : [];
    const activePlayers = (room.players || []).filter(p => !p.bankrupt);
    const passedCount = activePlayers.filter(p => passedList.includes(p.username)).length;
    const remainingBidders = activePlayers.filter(p => !passedList.includes(p.username));
    const allOthersPassed = (auc.highBidder && remainingBidders.length <= 1) || remainingBidders.length === 0;

    auctionModal.classList.remove('hidden');

    document.getElementById('auctionTileName').textContent = `${tile.name} (Value: $${tile.price})`;
    document.getElementById('auctionHighBid').textContent = `$${auc.highBid || 0}`;
    document.getElementById('auctionHighBidder').textContent = auc.highBidder
      ? `Leader: @${auc.highBidder}`
      : 'No bids yet';
    document.getElementById('auctionPassedSummary').textContent = `${passedCount}/${activePlayers.length} passed`;

    const hintEl = document.getElementById('auctionStatusHint');
    if (hintEl) {
      hintEl.textContent = allOthersPassed
        ? (auc.highBidder ? `All others passed — ready to award to @${auc.highBidder}!` : 'All players passed.')
        : 'Late bids extend timer to 10s.';
    }

    const biddersHtml = activePlayers.map(p => {
      const isLeader = auc.highBidder === p.username;
      const hasPassed = passedList.includes(p.username);
      const canIBid = canLocalUserControlPlayer(p, room);
      const minNext = (auc.highBid || 0) + 1;
      const next10 = (auc.highBid || 0) + 10;
      const next50 = (auc.highBid || 0) + 50;

      let controlsHtml = '';
      if (isLeader) {
        controlsHtml = `<span class="text-[11px] px-2.5 py-1 rounded bg-emerald-600/30 border border-emerald-500/50 text-emerald-300 font-bold">Leading</span>`;
      } else if (hasPassed) {
        controlsHtml = `<span class="text-[11px] px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-slate-400 font-semibold">Passed</span>`;
      } else if (!canIBid) {
        controlsHtml = `<span class="text-[11px] text-slate-400 italic">Bidding...</span>`;
      } else {
        controlsHtml = `
          <div class="flex items-center gap-1 flex-wrap justify-end">
            <button type="button" data-user="${p.username}" data-bid="${minNext}" ${p.money < minNext ? 'disabled' : ''}
              class="btn-auction-bid px-2 py-1 rounded bg-emerald-700 hover:bg-emerald-600 disabled:opacity-30 text-white font-bold text-[11px]">
              +$1
            </button>
            <button type="button" data-user="${p.username}" data-bid="${next10}" ${p.money < next10 ? 'disabled' : ''}
              class="btn-auction-bid px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-30 text-white font-bold text-[11px]">
              +$10
            </button>
            <button type="button" data-user="${p.username}" data-bid="${next50}" ${p.money < next50 ? 'disabled' : ''}
              class="btn-auction-bid px-2 py-1 rounded bg-sky-600 hover:bg-sky-500 disabled:opacity-30 text-white font-bold text-[11px]">
              +$50
            </button>
            <button type="button" data-pass-user="${p.username}"
              class="btn-auction-pass px-2 py-1 rounded bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold text-[11px]">
              Pass
            </button>
          </div>
        `;
      }

      return `
        <div class="p-2.5 rounded-lg border flex items-center justify-between gap-2 ${
          isLeader
            ? 'bg-emerald-950/40 border-emerald-500/70'
            : hasPassed
            ? 'bg-slate-900/40 border-slate-800 opacity-55'
            : 'bg-slate-900 border-slate-700'
        }">
          <div class="min-w-0">
            <div class="text-xs font-bold text-white truncate">${p.emoji || '👤'} @${p.username}</div>
            <div class="text-[11px] ${p.money < minNext ? 'text-red-400' : 'text-emerald-400'} font-semibold">$${p.money}</div>
          </div>
          ${controlsHtml}
        </div>
      `;
    }).join('');

    const listEl = document.getElementById('auctionBiddersList');
    if (listEl) {
      listEl.innerHTML = biddersHtml;
      listEl.querySelectorAll('.btn-auction-bid').forEach(btn => {
        btn.addEventListener('click', async () => {
          const latestRoom = allRoomsMap[currentRoomId] || room;
          if (!latestRoom.activeAuction) return;
          const bidderUser = btn.dataset.user;
          const bidAmt = parseInt(btn.dataset.bid, 10);
          const bidderObj = latestRoom.players.find(p => p.username === bidderUser && !p.bankrupt);
          if (!bidderObj || bidderObj.money < bidAmt || bidAmt <= (latestRoom.activeAuction.highBid || 0)) return;

          latestRoom.activeAuction.highBidder = bidderUser;
          latestRoom.activeAuction.highBid = bidAmt;
          latestRoom.activeAuction.passedPlayers = (latestRoom.activeAuction.passedPlayers || []).filter(u => u !== bidderUser);

          const now = Date.now();
          if (latestRoom.activeAuction.endTime && latestRoom.activeAuction.endTime - now < 10000) {
            latestRoom.activeAuction.endTime = now + 10000;
          }

          playSfx('cash');
          await saveRoomState(latestRoom);
        });
      });

      listEl.querySelectorAll('.btn-auction-pass').forEach(btn => {
        btn.addEventListener('click', async () => {
          const latestRoom = allRoomsMap[currentRoomId] || room;
          if (!latestRoom.activeAuction) return;
          const passUser = btn.dataset.passUser;
          if (!Array.isArray(latestRoom.activeAuction.passedPlayers)) latestRoom.activeAuction.passedPlayers = [];
          if (!latestRoom.activeAuction.passedPlayers.includes(passUser)) {
            latestRoom.activeAuction.passedPlayers.push(passUser);
          }
          await saveRoomState(latestRoom);
        });
      });
    }

    const btnFinalize = document.getElementById('btnFinalizeAuction');
    if (btnFinalize) {
      const isHost = !myAccount || room.hostUsername === myAccount.username;
      const endTime = auc.endTime || (Date.now() + 60000);

      if (allOthersPassed && isHost) {
        btnFinalize.disabled = false;
        btnFinalize.className = 'px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 ring-2 ring-emerald-300 text-white font-bold text-xs shadow transition whitespace-nowrap';
        btnFinalize.textContent = auc.highBidder ? `Sold! Award ($${auc.highBid})` : 'Close (No Bids)';
        btnFinalize.onclick = () => finalizeActiveAuction(allRoomsMap[currentRoomId] || room);
      } else {
        btnFinalize.disabled = true;
        btnFinalize.onclick = null;
        btnFinalize.className = 'px-4 py-2 rounded-lg bg-emerald-700 opacity-75 cursor-not-allowed text-white font-bold text-xs shadow whitespace-nowrap';
        const initialLeft = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
        btnFinalize.textContent = initialLeft > 0 ? `Closing in ${initialLeft}s...` : 'Awarding...';
      }

      globalAuctionInterval = setInterval(() => {
        const latestRoom = allRoomsMap[currentRoomId] || room;
        if (!latestRoom || !latestRoom.activeAuction) {
          clearInterval(globalAuctionInterval);
          globalAuctionInterval = null;
          return;
        }
        const timeLeft = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
        if (timeLeft > 0) {
          if (!allOthersPassed || !isHost) {
            btnFinalize.textContent = `Closing in ${timeLeft}s...`;
          }
        } else {
          btnFinalize.textContent = 'Awarding...';
          clearInterval(globalAuctionInterval);
          globalAuctionInterval = null;
          if (isHost && latestRoom.activeAuction) {
            finalizeActiveAuction(latestRoom);
          }
        }
      }, 500);
    }
  } else {
    lastAuctionKeySeen = null;
    auctionModal.classList.add('hidden');
  }
}

// ============================================================================
// 11. VOTE TO END GAME, RESIGN, & PRE-GAME ORDER ROLL MODALS
// ============================================================================
async function executeVoteEndGame(room) {
  if (!myAccount) return;
  const activePlayers = (room.players || []).filter(p => !p.bankrupt);
  if (activePlayers.length < 2) return;

  room.activeEndVote = {
    initiator: myAccount.username,
    yesVotes: [myAccount.username],
    noVotes: [],
    expiresAt: Date.now() + 60000
  };

  activePlayers.forEach(p => {
    if (p.isSimulated && !room.activeEndVote.yesVotes.includes(p.username)) {
      room.activeEndVote.yesVotes.push(p.username);
    }
  });

  // Check if already passed (e.g. host + simulated players form majority)
  const totalActive = activePlayers.length;
  const votesNeededForYes = Math.floor(totalActive / 2) + 1;
  if (room.activeEndVote.yesVotes.length >= votesNeededForYes) {
    room.status = 'finished';
    room.activeEndVote = null;
    const rankedPlayers = activePlayers.map(p => ({ ...p, nw: calculateNetWorth(room, p) })).sort((a, b) => b.nw - a.nw);
    room.winnerName = `${rankedPlayers[0].displayName} (@${rankedPlayers[0].username})`;
    room.logs.unshift({ time: Date.now(), text: `Majority voted YES! @${rankedPlayers[0].username} wins by Net Worth!` });
    playSfx('trade');
    await saveRoomState(room);
    return;
  }

  if (!room.logs) room.logs = [];
  room.logs.unshift({ time: Date.now(), text: `@${myAccount.username} called a vote to end the game (60s to decide).` });

  playSfx('jail');
  await saveRoomState(room);
}

async function submitVoteDecision(room, isYes) {
  if (!myAccount || !room.activeEndVote) return;

  if (Date.now() > room.activeEndVote.expiresAt) {
    room.activeEndVote = null;
    if (!room.logs) room.logs = [];
    room.logs.unshift({ time: Date.now(), text: `The vote to end the game expired and was reset.` });
    await saveRoomState(room);
    return;
  }

  const username = myAccount.username;
  if (isYes && !room.activeEndVote.yesVotes.includes(username)) {
    room.activeEndVote.yesVotes.push(username);
  } else if (!isYes && !room.activeEndVote.noVotes.includes(username)) {
    room.activeEndVote.noVotes.push(username);
  }

  const activePlayers = (room.players || []).filter(p => !p.bankrupt);
  const totalActive = activePlayers.length;
  const votesNeededForYes = Math.floor(totalActive / 2) + 1;
  const votesNeededForNo = totalActive - votesNeededForYes + 1;

  if (room.activeEndVote.yesVotes.length >= votesNeededForYes) {
    room.status = 'finished';
    room.activeEndVote = null;
    const rankedPlayers = activePlayers.map(p => ({
      ...p,
      nw: calculateNetWorth(room, p)
    })).sort((a, b) => b.nw - a.nw);

    room.winnerName = `${rankedPlayers[0].displayName} (@${rankedPlayers[0].username})`;
    if (!room.logs) room.logs = [];
    room.logs.unshift({ time: Date.now(), text: `Majority voted YES! @${rankedPlayers[0].username} wins by Net Worth!` });
    playSfx('trade');
  } else if (room.activeEndVote.noVotes.length >= votesNeededForNo) {
    if (!room.logs) room.logs = [];
    room.logs.unshift({ time: Date.now(), text: `The vote to end the game failed (Majority rejected).` });
    room.activeEndVote = null;
  }

  await saveRoomState(room);
}

function syncEndGameVoteModal(room) {
  let voteModal = document.getElementById('modalVoteEndGame');
  if (!voteModal) {
    voteModal = document.createElement('div');
    voteModal.id = 'modalVoteEndGame';
    voteModal.className = 'fixed inset-0 z-[60] hidden bg-black/80 flex items-center justify-center p-4';
    voteModal.innerHTML = `
      <div class="bg-slate-800 border-2 border-amber-500 rounded-xl max-w-sm w-full p-5 shadow-2xl text-center space-y-4">
        <div class="text-4xl mb-2">⚠️</div>
        <h3 class="text-lg font-bold text-white">End Game Request</h3>
        <p id="voteEndGameText" class="text-sm font-semibold text-slate-300"></p>
        <div class="flex items-center justify-center gap-3 pt-3 border-t border-slate-700">
          <button id="btnVoteContinue" class="px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-bold text-xs">Continue Playing</button>
          <button id="btnVoteEnd" class="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow">End Game</button>
        </div>
      </div>
    `;
    document.body.appendChild(voteModal);

    document.getElementById('btnVoteContinue').onclick = async () => {
      if (currentRoomId && allRoomsMap[currentRoomId]) await submitVoteDecision(allRoomsMap[currentRoomId], false);
    };
    document.getElementById('btnVoteEnd').onclick = async () => {
      if (currentRoomId && allRoomsMap[currentRoomId]) await submitVoteDecision(allRoomsMap[currentRoomId], true);
    };
  }

  if (room.activeEndVote && Date.now() > room.activeEndVote.expiresAt) {
    room.activeEndVote = null;
  }

  if (room.activeEndVote && myAccount) {
    const hasVoted = room.activeEndVote.yesVotes.includes(myAccount.username) || room.activeEndVote.noVotes.includes(myAccount.username);
    const amIPlaying = (room.players || []).some(p => p.username === myAccount.username && !p.bankrupt);

    if (amIPlaying && !hasVoted) {
      document.getElementById('voteEndGameText').textContent = `@${room.activeEndVote.initiator} wants to end the game early and calculate final Net Worth. What is your decision?`;
      voteModal.classList.remove('hidden');
    } else {
      voteModal.classList.add('hidden');
    }
  } else {
    voteModal.classList.add('hidden');
  }
}

function syncResignModal(room) {
  let modal = document.getElementById('modalResignConfirm');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'modalResignConfirm';
    modal.className = 'fixed inset-0 z-[70] hidden bg-black/80 flex items-center justify-center p-4';
    modal.innerHTML = `
      <div class="bg-slate-800 border-2 border-red-500 rounded-xl max-w-sm w-full p-5 shadow-2xl text-center space-y-4">
        <div class="text-4xl mb-2">🏳️</div>
        <h3 class="text-lg font-bold text-white">Resign from Game?</h3>
        <p class="text-sm font-semibold text-slate-300">Are you sure? All your properties will return to the bank, your debt will be cleared, and you will be eliminated.</p>
        <div class="flex items-center justify-center gap-3 pt-3 border-t border-slate-700">
          <button id="btnCancelResign" class="px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-bold text-xs">Cancel</button>
          <button id="btnConfirmResign" class="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow">Yes, Resign</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    document.getElementById('btnCancelResign').onclick = () => {
      document.getElementById('modalResignConfirm').classList.add('hidden');
    };
    document.getElementById('btnConfirmResign').onclick = async () => {
      if (currentRoomId && allRoomsMap[currentRoomId]) {
        await executeResign(allRoomsMap[currentRoomId]);
      }
    };
  }
}

async function executeResign(room) {
  if (!myAccount) return;
  const player = room.players.find(p => p.username === myAccount.username);
  if (!player || player.bankrupt) return;

  player.bankrupt = true;
  player.money = 0;
  (player.jailFreeDecks || []).forEach(src => returnJailCardToDeckBottom(room, src));
  player.jailFreeDecks = [];
  player.jailFreeCards = 0;

  // Cancel any pending trade involving the resigning player
  if (room.activeTrade && (room.activeTrade.from === player.username || room.activeTrade.to === player.username)) {
    room.activeTrade = null;
  }

  // Return all their properties to the bank
  Object.entries(room.properties).forEach(([tid, st]) => {
    if (st.owner === player.username) {
      delete room.properties[tid];
    }
  });

  // Wipe debt if they owed money
  if (room.pendingDebt && room.pendingDebt.debtor === player.username) {
    room.pendingDebt = null;
    if (room.turnPhase === 'DEBT_RESOLUTION') {
      room.turnPhase = 'POST_ROLL';
    }
  }

  if (!room.logs) room.logs = [];
  room.logs.unshift({
    time: Date.now(),
    text: `🏳️ @${player.username} has resigned! Their properties return to the Bank.`
  });

  playSfx('jail');
  const resignModal = document.getElementById('modalResignConfirm');
  if (resignModal) resignModal.classList.add('hidden');

  const survivors = room.players.filter(p => !p.bankrupt);
  if (survivors.length === 1) {
    room.status = 'finished';
    room.winnerName = `${survivors[0].displayName} (@${survivors[0].username})`;
    room.logs.unshift({
      time: Date.now(),
      text: `GAME OVER! @${survivors[0].username} wins COPYPOLY!`
    });
    await saveRoomState(room);
    return;
  }

  if (room.players[room.turnIndex] && room.players[room.turnIndex].username === player.username) {
    room.turnPhase = 'POST_ROLL';
    room.activeAuction = null;
    await executeEndTurn(room);
  } else {
    await saveRoomState(room);
  }
}

function syncOrderRollModal(room) {
  let modal = document.getElementById('modalOrderRoll');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'modalOrderRoll';
    modal.className = 'fixed inset-0 z-[65] hidden bg-slate-950 flex items-center justify-center p-4';
    document.body.appendChild(modal);
  }

  if (room.status !== 'rolling_order') {
    modal.classList.add('hidden');
    return;
  }

  const isHost = myAccount && room.hostUsername === myAccount.username;

  if (isHost) {
    let botsRolled = false;
    (room.activeRollers || []).forEach(username => {
      const p = room.players.find(x => x.username === username);
      if (p && p.isSimulated && !(room.orderRolls || {})[username]) {
        if (!room.orderRolls) room.orderRolls = {};
        const d1 = Math.floor(Math.random() * 6) + 1;
        const d2 = Math.floor(Math.random() * 6) + 1;
        room.orderRolls[username] = { d1, d2, total: d1 + d2 };
        botsRolled = true;
      }
    });
    if (botsRolled) saveRoomState(room);
  }

  modal.classList.remove('hidden');

  const allRolled = (room.activeRollers || []).every(u => room.orderRolls && room.orderRolls[u]);

  const playersHtml = (room.activeRollers || []).map(u => {
    const p = room.players.find(x => x.username === u) || { color: '#fff', emoji: '👤' };
    const roll = room.orderRolls ? room.orderRolls[u] : null;
    return `
      <div class="p-3 rounded-xl bg-slate-800 border-2 border-slate-700 flex items-center justify-between mb-2 shadow-sm">
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 rounded-full flex items-center justify-center text-sm" style="background:${p.color}30; border:2px solid ${p.color}">${p.emoji}</div>
          <span class="font-bold text-white">@${u}</span>
        </div>
        <div>
          ${roll
            ? `<span class="font-extrabold text-emerald-400 text-lg tracking-widest">[ ${roll.d1} ] [ ${roll.d2} ] = <span class="text-white ml-1">${roll.total}</span></span>`
            : `<span class="text-xs text-slate-400 font-semibold animate-pulse">Waiting to roll...</span>`}
        </div>
      </div>
    `;
  }).join('');

  let actionHtml = '';
  if (!allRolled) {
    if (myAccount && (room.activeRollers || []).includes(myAccount.username) && !(room.orderRolls || {})[myAccount.username]) {
      actionHtml = `<button id="btnOrderRollDice" class="px-6 py-3.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-extrabold text-lg shadow-lg transition w-full">🎲 ROLL DICE</button>`;
    } else {
      actionHtml = `<div class="p-3 rounded-lg bg-slate-900 border border-slate-700 text-center text-amber-400 font-bold text-sm shadow-inner">Waiting for others to roll...</div>`;
    }
  } else {
    if (isHost) {
      actionHtml = `<button id="btnConfirmOrderRoll" class="px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-lg shadow-lg transition w-full">Confirm Results</button>`;
    } else {
      actionHtml = `<div class="p-3 rounded-lg bg-slate-900 border border-slate-700 text-center text-emerald-400 font-bold text-sm animate-pulse shadow-inner">Waiting for Host to resolve rolls...</div>`;
    }
  }

  modal.innerHTML = `
    <div class="bg-slate-900 border-4 border-slate-700 rounded-3xl max-w-sm w-full p-5 shadow-2xl flex flex-col max-h-[90vh]">
      <div class="text-center mb-5 mt-2">
        <h2 class="text-2xl font-black text-white tracking-wide uppercase">Who Goes First?</h2>
        <p class="text-slate-400 text-xs mt-1">Highest roll starts. Ties will reroll.</p>
      </div>
      <div class="overflow-y-auto flex-1 pb-4">
        ${playersHtml}
      </div>
      <div class="mt-auto pt-4 border-t border-slate-700">
        ${actionHtml}
      </div>
    </div>
  `;

  const btnRoll = document.getElementById('btnOrderRollDice');
  if (btnRoll) {
    btnRoll.onclick = async () => {
      if (!myAccount) return;
      if (!room.orderRolls) room.orderRolls = {};
      const d1 = Math.floor(Math.random() * 6) + 1;
      const d2 = Math.floor(Math.random() * 6) + 1;
      room.orderRolls[myAccount.username] = { d1, d2, total: d1 + d2 };
      playSfx('dice');
      await saveRoomState(room);
    };
  }

  const btnConfirm = document.getElementById('btnConfirmOrderRoll');
  if (btnConfirm) {
    btnConfirm.onclick = async () => {
      let maxTotal = -1;
      room.activeRollers.forEach(u => {
        if (room.orderRolls[u].total > maxTotal) maxTotal = room.orderRolls[u].total;
      });
      const tiedPlayers = room.activeRollers.filter(u => room.orderRolls[u].total === maxTotal);

      if (tiedPlayers.length > 1) {
        room.activeRollers = tiedPlayers;
        room.orderRolls = {};
        if (!room.logs) room.logs = [];
        room.logs.unshift({ time: Date.now(), text: `Tie for ${maxTotal}! Rerolling...` });
        playSfx('jail');
      } else {
        const winner = tiedPlayers[0];
        const winIdx = room.players.findIndex(p => p.username === winner);
        room.players = [...room.players.slice(winIdx), ...room.players.slice(0, winIdx)];

        room.status = 'playing';
        room.turnIndex = 0;
        room.turnNumber = 1;
        room.turnPhase = 'PRE_ROLL';
        room.activeRollers = [];
        room.orderRolls = {};

        if (!room.logs) room.logs = [];
        room.logs.unshift({ time: Date.now(), text: `@${winner} rolled highest (${maxTotal}) and goes first!` });
        playSfx('trade');
      }
      await saveRoomState(room);
    };
  }
}

// ============================================================================
// 12. EVENT LISTENERS ON LOAD
// ============================================================================
window.addEventListener('DOMContentLoaded', async () => {
  const btnDb = document.getElementById('btnDbStatus');
  if (btnDb) {
    btnDb.addEventListener('click', () => {
      showToast(dbDiagnosticMessage, isCloudConnected ? 'emerald' : 'rose');
    });
  }

  document.getElementById('tabAuthRegister').addEventListener('click', () => setAuthTab('register'));
  document.getElementById('tabAuthLogin').addEventListener('click', () => setAuthTab('login'));
  document.getElementById('formAuth').addEventListener('submit', handleAuthSubmit);

  document.getElementById('btnToggleSound').addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    const icon = document.getElementById('iconSound');
    icon.className = soundEnabled ? 'fa-solid fa-volume-high text-emerald-400' : 'fa-solid fa-volume-xmark text-slate-500';
  });

  document.getElementById('btnSwitchAccount').addEventListener('click', () => {
    showViewSection('auth');
  });

  document.getElementById('btnLeaveRoom').addEventListener('click', () => {
    currentRoomId = null;
    const badge = document.getElementById('navRoomBadge');
    if (badge) badge.classList.add('hidden');
    showViewSection('lobby');
    renderLobbyViews();
  });

  const btnCancelToken = document.getElementById('btnCancelTokenPicker');
  if (btnCancelToken) {
    btnCancelToken.addEventListener('click', () => {
      document.getElementById('modalTokenPicker').classList.add('hidden');
      activeTokenPickerCallback = null;
    });
  }

  document.getElementById('formCreateRoom').addEventListener('submit', handleCreateRoom);
  document.getElementById('formSendInvite').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('inputInviteUsername');
    sendUsernameInvite(input.value);
    input.value = '';
  });
  document.getElementById('btnAddHotseatPlayer').addEventListener('click', addHotseatSimulatedPlayer);

  const startBtn = document.getElementById('btnStartBoardGame');
  if (startBtn) startBtn.addEventListener('click', startRoomBoardGame);

  const btnSidebarTrade = document.getElementById('btnOpenTradeHubSidebar');
  if (btnSidebarTrade) {
    btnSidebarTrade.addEventListener('click', () => {
      if (currentRoomId && allRoomsMap[currentRoomId]) openTradeHubModal(allRoomsMap[currentRoomId]);
    });
  }

  const btnClose = document.getElementById('btnCloseTradeModal');
  if (btnClose) btnClose.addEventListener('click', () => {
    document.getElementById('modalTradeHub').classList.add('hidden');
  });

  const btnCancel = document.getElementById('btnCancelTradeModal');
  if (btnCancel) btnCancel.addEventListener('click', () => {
    document.getElementById('modalTradeHub').classList.add('hidden');
  });

  const btnSubmitTrade = document.getElementById('btnSubmitTradeProposal');
  if (btnSubmitTrade) btnSubmitTrade.addEventListener('click', submitTradeProposal);

  // Floating non-blocking panel drag & minimize controls
  makePanelDraggable(document.getElementById('panelTradeHub'));
  makePanelDraggable(document.getElementById('panelIncomingTrade'));
  makePanelDraggable(document.getElementById('panelAuction'));

  const btnMinTradeHub = document.getElementById('btnMinimizeTradeHub');
  if (btnMinTradeHub) btnMinTradeHub.addEventListener('click', () => setTradeHubMinimized(!tradeHubMinimized));

  const btnMinIncoming = document.getElementById('btnMinimizeIncomingTrade');
  if (btnMinIncoming) btnMinIncoming.addEventListener('click', () => setIncomingTradeMinimized(!incomingTradeMinimized));

  const btnMinAuction = document.getElementById('btnMinimizeAuction');
  if (btnMinAuction) btnMinAuction.addEventListener('click', () => setAuctionMinimized(!auctionMinimized));

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const th = document.getElementById('modalTradeHub');
      if (th && !th.classList.contains('hidden')) th.classList.add('hidden');
    }
  });

  // Mobile bottom navigation tabs & board zoom controls
  document.querySelectorAll('.mobile-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => setMobileActiveTab(btn.dataset.mobileTab));
  });

  const btnMobileBack = document.getElementById('btnMobileDeedBack');
  if (btnMobileBack) {
    btnMobileBack.addEventListener('click', () => setMobileActiveTab('board'));
  }

  const btnMobileZoom = document.getElementById('btnMobileBoardZoom');
  if (btnMobileZoom) {
    btnMobileZoom.addEventListener('click', () => {
      toggleMobileBoardZoom(currentRoomId ? allRoomsMap[currentRoomId] : null);
    });
  }

  window.addEventListener('resize', () => {
    const nowDesktop = isDesktopViewport();
    if (nowDesktop !== lastViewportIsDesktop) {
      lastViewportIsDesktop = nowDesktop;
      if (nowDesktop && mobileBoardZoomed) {
        toggleMobileBoardZoom(null);
      }
      applyMobileTabLayout();
      if (currentRoomId && allRoomsMap[currentRoomId]) {
        renderFullBoardGame(allRoomsMap[currentRoomId]);
      }
    }
  });

  await initDatabaseAndAuth();
});
