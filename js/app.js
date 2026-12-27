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
  }