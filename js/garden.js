// Inside handleSlotClick() -> empty slot check:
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

  // Inside handleSlotClick() -> grown harvest check:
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