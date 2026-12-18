import { SCENE_DEFS } from '../engine/iso.js';
import { createStage } from '../engine/stage.js';
import { tagMarkup } from '../engine/shapes.js';

export function createPlaceholderScene(container, title) {
  const stage = createStage(container, {
    view: [0, 0, 640, 410],
    origin: [320, 205],
    floor: -30,
    defs: SCENE_DEFS,
    label: `Diagram placeholder for ${title}`,
  });

  stage.add('badge', {
    className: 'tag',
    depth: 100,
    markup: tagMarkup({
      lines: [title, 'Animation coming soon'],
      dx: -95,
      dy: -22,
      w: 190,
      lead: false,
    }),
  });

  return {
    show() {
      stage.set({ badge: { x: 0, y: 0, z: 0 } }, { animate: false });
    },
    destroy: stage.destroy,
  };
}
