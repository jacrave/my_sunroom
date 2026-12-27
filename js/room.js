import { DECOR } from './data/decor.js';
import { saveState } from './gameState.js';

export function renderDecor(state, layer, roomFrame, isDecorMode) {
  layer.innerHTML = '';
  layer.classList.toggle('decor-mode', isDecorMode);

  Object.entries(state.placedDecor).forEach(([id, pos]) => {
    const meta = DECOR.find(d => d.id === id);
    if (!meta) return;

    const item = document.createElement('div');
    item.className = 'decor-item';
    item.style.left = `${pos.x}%`;
    item.style.top = `${pos.y}%`;
    item.style.width = `${meta.width}px`;

    const img = document.createElement('img');
    img.src = meta.img;
    img.alt = meta.name;
    item.appendChild(img);

    if (isDecorMode) {
      item.addEventListener('pointerdown', e => {
        e.preventDefault();
        item.setPointerCapture(e.pointerId);

        const move = ev => {
          const rect = roomFrame.getBoundingClientRect();
          const x = Math.max(5, Math.min(95, ((ev.clientX - rect.left) / rect.width) * 100));
          const y = Math.max(8, Math.min(92, ((ev.clientY - rect.top) / rect.height) * 100));
          item.style.left = `${x}%`;
          item.style.top = `${y}%`;
          state.placedDecor[id] = { x, y };
        };

        const up = () => {
          item.removeEventListener('pointermove', move);
          item.removeEventListener('pointerup', up);
          saveState(state);
        };

        item.addEventListener('pointermove', move);
        item.addEventListener('pointerup', up);
      });
    }

    layer.appendChild(item);
  });
}