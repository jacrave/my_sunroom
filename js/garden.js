import { PLANTS, POTS } from './data/plants.js';
import { saveState } from './gameState.js';

export function getPlant(id) {
  return PLANTS.find(p => p.id === id);
}

export function getPot(id) {
  return POTS.find(p => p.id === id) || POTS[0];
}

export function updateGrowth(state) {
  const now = Date.now();
  let changed = false;

  state.slots.forEach(slot => {
    if (!slot.plantId || !slot.plantedAt) return;
    const plant = getPlant(slot.plantId);
    if (!plant) return;

    const elapsedSec = (now - slot.plantedAt) / 1000;
    const targetStage = Math.min(3, 1 + Math.floor(elapsedSec / plant.stageSeconds));
    if (targetStage > slot.stage) {
      slot.stage = targetStage;
      slot.watered = targetStage === 3;
      changed = true;
    }
  });

  if (changed) saveState(state);
}

export function handleSlotClick(state, index, activeTab, onUpdate) {
  const slot = state.slots[index];
  if (!slot) return;

  // Swap pot when in Pots tab
  if (activeTab === 'pots') {
    slot.potId = state.selectedPot;
    saveState(state);
    onUpdate(`Swapped to ${getPot(slot.potId).name} pot`);
    return;
  }

  // Empty slot -> plant selected seed
  if (!slot.plantId) {
    const plant = getPlant(state.selectedPlant);
    if (!plant) return;
    if (!state.unlockedPlants.includes(plant.id)) {
      onUpdate(`Unlock ${plant.name} first`);
      return;
    }
    if (state.dew < plant.cost) {
      onUpdate(`Need ${plant.cost} Dew to plant ${plant.name}`);
      return;
    }
    state.dew -= plant.cost;
    slot.plantId = plant.id;
    slot.plantedAt = Date.now();
    slot.stage = 1;
    slot.watered = true;
    saveState(state);
    onUpdate(`Planted ${plant.name}`);
    return;
  }

  // Grown -> harvest Dew
  const plant = getPlant(slot.plantId);
  if (slot.stage >= 3) {
    state.dew += plant.harvestDew;
    state.totalHarvests += 1;
    slot.plantId = null;
    slot.plantedAt = null;
    slot.stage = 0;
    slot.watered = false;
    saveState(state);
    onUpdate(`Harvested +${plant.harvestDew} Dew (${state.totalHarvests} total)`);
    return;
  }

  // Growing -> water to speed up
  slot.plantedAt -= plant.stageSeconds * 500;
  slot.watered = true;
  updateGrowth(state);
  saveState(state);
  onUpdate(`Watered ${plant.name}`);
}

export function renderPlanters(state, container, onSlotTap) {
  container.innerHTML = '';
  state.slots.forEach((slot, idx) => {
    const el = document.createElement('div');
    el.className = 'planter-slot';

    if (slot.plantId) {
      const plant = getPlant(slot.plantId);
      const badge = document.createElement('div');
      badge.className = `slot-badge ${slot.stage >= 3 ? 'ready' : 'water'}`;
      badge.textContent = slot.stage >= 3 ? `Harvest +${plant.harvestDew}` : `Tap to Water`;
      el.appendChild(badge);

      const pImg = document.createElement('img');
      pImg.src = plant.img;
      pImg.alt = plant.name;
      pImg.className = `plant-img stage-${slot.stage}`;
      el.appendChild(pImg);
    }

    const pot = getPot(slot.potId);
    const potImg = document.createElement('img');
    potImg.src = pot.img;
    potImg.alt = pot.name;
    potImg.className = 'pot-img';
    el.appendChild(potImg);

    el.addEventListener('click', () => onSlotTap(idx));
    container.appendChild(el);
  });
}
