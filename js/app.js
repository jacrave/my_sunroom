import { PLANTS, POTS } from './data/plants.js';
import { DECOR, ROOMS } from './data/decor.js';
import { loadState, saveState, resetState } from './gameState.js';
import { updateGrowth, handleSlotClick, renderPlanters } from './garden.js';
import { renderDecor } from './room.js';

let state = loadState();
let activeTab = 'plants';
let decorMode = false;
let adPlaying = false;

const DEW_PACKS = [
  { id: 'pack_small', name: 'Dew Drop Pouch', amount: 100, price: '$0.99' },
  { id: 'pack_med', name: 'Rainwater Bucket', amount: 350, price: '$2.99' },
  { id: 'pack_lg', name: 'Greenhouse Tank', amount: 900, price: '$5.99' }
];

const dewEl = document.getElementById('dew-count');
const roomBg = document.getElementById('room-bg');
const roomFrame = document.getElementById('room-frame');
const decorLayer = document.getElementById('decor-layer');
const planterGrid = document.getElementById('planter-grid');
const catalogGrid = document.getElementById('catalog-grid');
const statusHint = document.getElementById('status-hint');
const decorToggle = document.getElementById('decor-toggle');
const themeToggle = document.getElementById('theme-toggle');
const resetModal = document.getElementById('reset-modal');

function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
  themeToggle.textContent = state.theme === 'light' ? '🌙' : '☀️';
}

function setHint(text) {
  statusHint.textContent = text;
}

function watchAdForDew() {
  if (adPlaying) return;
  adPlaying = true;
  let secondsLeft = 5;
  setHint(`Watching ad... ${secondsLeft}s remaining`);

  const timer = setInterval(() => {
    secondsLeft -= 1;
    if (secondsLeft > 0) {
      setHint(`Watching ad... ${secondsLeft}s remaining`);
    } else {
      clearInterval(timer);
      adPlaying = false;
      state.dew += 25;
      saveState(state);
      setHint('Ad complete! Earned +25 Free Dew');
      renderAll();
    }
  }, 1000);
}

function renderCatalog() {
  catalogGrid.innerHTML = '';

  if (activeTab === 'plants') {
    PLANTS.forEach(p => {
      const unlocked = state.unlockedPlants.includes(p.id);
      const meetsHarvests = state.totalHarvests >= p.requiredHarvests;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `catalog-card ${unlocked && state.selectedPlant === p.id ? 'selected' : ''}`;

      const metaText = unlocked
        ? `${p.cost} Dew · +${p.harvestDew}`
        : meetsHarvests
          ? `Unlock: ${p.unlockCost} Dew`
          : `🔒 ${state.totalHarvests}/${p.requiredHarvests} harvests`;

      card.innerHTML = `
        <img src="${p.img}" alt="${p.name}" style="${unlocked ? '' : 'opacity:0.45;filter:grayscale(60%);'}" />
        <div class="card-name">${p.name}</div>
        <div class="card-meta">${metaText}</div>
      `;

      card.onclick = () => {
        if (!unlocked) {
          if (!meetsHarvests) {
            return setHint(`Harvest ${p.requiredHarvests - state.totalHarvests} more plant(s) to unlock ${p.name}`);
          }
          if (state.dew < p.unlockCost) {
            return setHint(`Need ${p.unlockCost} Dew to unlock ${p.name}`);
          }
          state.dew -= p.unlockCost;
          state.unlockedPlants.push(p.id);
          state.selectedPlant = p.id;
          saveState(state);
          setHint(`Unlocked ${p.name}!`);
          return renderAll();
        }
        state.selectedPlant = p.id;
        saveState(state);
        setHint(`Tap an empty pot to plant ${p.name}`);
        renderCatalog();
      };
      catalogGrid.appendChild(card);
    });
  } else if (activeTab === 'pots') {
    POTS.forEach(pot => {
      const owned = state.unlockedPots.includes(pot.id);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `catalog-card ${state.selectedPot === pot.id ? 'selected' : ''}`;
      card.innerHTML = `
        <img src="${pot.img}" alt="${pot.name}" />
        <div class="card-name">${pot.name}</div>
        <div class="card-meta">${owned ? 'Owned · Tap slot' : `${pot.cost} Dew`}</div>
      `;
      card.onclick = () => {
        if (!owned) {
          if (state.dew < pot.cost) return setHint(`Need ${pot.cost} Dew for ${pot.name}`);
          state.dew -= pot.cost;
          state.unlockedPots.push(pot.id);
        }
        state.selectedPot = pot.id;
        saveState(state);
        setHint(`Tap any slot to swap to ${pot.name}`);
        renderAll();
      };
      catalogGrid.appendChild(card);
    });
  } else if (activeTab === 'decor') {
    DECOR.forEach(d => {
      const placed = Boolean(state.placedDecor[d.id]);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `catalog-card ${placed ? 'selected' : ''}`;
      card.innerHTML = `
        <img src="${d.img}" alt="${d.name}" />
        <div class="card-name">${d.name}</div>
        <div class="card-meta">${placed ? 'Placed · Tap to toggle' : `${d.cost} Dew`}</div>
      `;
      card.onclick = () => {
        if (placed) {
          delete state.placedDecor[d.id];
          setHint(`Removed ${d.name}`);
        } else {
          if (state.dew < d.cost) return setHint(`Need ${d.cost} Dew for ${d.name}`);
          state.dew -= d.cost;
          state.placedDecor[d.id] = { x: d.x, y: d.y };
          setHint(`Placed ${d.name} (toggle Decor Mode to drag)`);
        }
        saveState(state);
        renderAll();
      };
      catalogGrid.appendChild(card);
    });
  } else if (activeTab === 'rooms') {
    ROOMS.forEach(r => {
      const owned = state.unlockedRooms.includes(r.id);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `catalog-card ${state.activeRoom === r.id ? 'selected' : ''}`;
      card.innerHTML = `
        <img src="${r.img}" alt="${r.name}" style="object-fit:cover;width:100%;" />
        <div class="card-name">${r.name}</div>
        <div class="card-meta">${state.activeRoom === r.id ? 'Active' : owned ? 'Owned' : `${r.cost} Dew`}</div>
      `;
      card.onclick = () => {
        if (!owned) {
          if (state.dew < r.cost) return setHint(`Need ${r.cost} Dew to unlock ${r.name}`);
          state.dew -= r.cost;
          state.unlockedRooms.push(r.id);
        }
        state.activeRoom = r.id;
        saveState(state);
        setHint(`Switched to ${r.name}`);
        renderAll();
      };
      catalogGrid.appendChild(card);
    });
  } else if (activeTab === 'shop') {
    // Free Dew rewarded ad card
    const adCard = document.createElement('button');
    adCard.type = 'button';
    adCard.className = 'catalog-card';
    adCard.innerHTML = `
      <div style="font-size:28px;margin:6px 0;">📺</div>
      <div class="card-name">Watch Ad</div>
      <div class="card-meta">+25 Free Dew</div>
    `;
    adCard.onclick = () => watchAdForDew();
    catalogGrid.appendChild(adCard);

    // Dew purchase packs (simulated for web testing)
    DEW_PACKS.forEach(pack => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'catalog-card';
      card.innerHTML = `
        <div style="font-size:28px;margin:6px 0;">💧</div>
        <div class="card-name">${pack.name}</div>
        <div class="card-meta">+${pack.amount} Dew · ${pack.price}</div>
      `;
      card.onclick = () => {
        state.dew += pack.amount;
        saveState(state);
        setHint(`Test purchase: +${pack.amount} Dew added!`);
        renderAll();
      };
      catalogGrid.appendChild(card);
    });
  }
}

function renderAll() {
  dewEl.textContent = state.dew;
  const room = ROOMS.find(r => r.id === state.activeRoom) || ROOMS[0];
  roomBg.src = room.img;
  applyTheme();
  renderPlanters(state, planterGrid, idx => {
    handleSlotClick(state, idx, activeTab, msg => {
      setHint(msg);
      renderAll();
    });
  });
  renderDecor(state, decorLayer, roomFrame, decorMode);
  renderCatalog();
}

document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeTab = btn.dataset.tab;
    renderCatalog();
  });
});

decorToggle.addEventListener('click', () => {
  decorMode = !decorMode;
  decorToggle.classList.toggle('active', decorMode);
  setHint(decorMode ? 'Drag any placed decor item around the room' : 'Decor Mode off');
  renderDecor(state, decorLayer, roomFrame, decorMode);
});

themeToggle.addEventListener('click', () => {
  state.theme = state.theme === 'light' ? 'dark' : 'light';
  saveState(state);
  applyTheme();
});

document.getElementById('reset-btn').addEventListener('click', () => resetModal.classList.remove('hidden'));
document.getElementById('cancel-reset').addEventListener('click', () => resetModal.classList.add('hidden'));
document.getElementById('confirm-reset').addEventListener('click', () => {
  state = resetState();
  resetModal.classList.add('hidden');
  setHint('Room reset');
  renderAll();
});

updateGrowth(state);
renderAll();
setInterval(() => {
  updateGrowth(state);
  renderPlanters(state, planterGrid, idx => {
    handleSlotClick(state, idx, activeTab, msg => {
      setHint(msg);
      renderAll();
    });
  });
}, 1000);