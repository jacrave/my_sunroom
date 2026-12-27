const STORAGE_KEY = 'my_sunroom_state_v2';

export function createDefaultState() {
  return {
    dew: 40,
    totalHarvests: 0,
    theme: 'light',
    activeRoom: 'sunroom',
    unlockedRooms: ['sunroom'],
    unlockedPots: ['terracotta_saucer'],
    unlockedPlants: ['croton', 'caladium', 'aglaonema'],
    selectedPlant: 'croton',
    selectedPot: 'terracotta_saucer',
    slots: [
      { potId: 'terracotta_saucer', plantId: 'croton', plantedAt: Date.now(), stage: 1, watered: true },
      { potId: 'terracotta_saucer', plantId: null, plantedAt: null, stage: 0, watered: false },
      { potId: 'terracotta_saucer', plantId: null, plantedAt: null, stage: 0, watered: false },
      { potId: 'terracotta_saucer', plantId: null, plantedAt: null, stage: 0, watered: false }
    ],
    placedDecor: {}
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    return { ...createDefaultState(), ...JSON.parse(raw) };
  } catch {
    return createDefaultState();
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetState() {
  localStorage.removeItem(STORAGE_KEY);
  return createDefaultState();
}