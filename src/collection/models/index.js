import { buildHat } from './hat.js';
import { buildArcade } from './arcade.js';
import { buildBubble } from './bubble.js';
import { buildDial } from './dial.js';
import { buildTins } from './tins.js';

export const builders = {
  'brilliant-builders': buildHat,
  angstrom: buildArcade,
  'hr-chatbot': buildBubble,
  hearttrend: buildDial,
  'recommendation-system': buildTins,
};

/* open, design, code, AI model, result: the same five stops for every project */
export const STOPS = [[0, 0, 0, 0, 0], [0.55, 1, 0, 0, 0], [0.8, 0, 1, 0, 0], [1, 0, 0, 1, 0], [0, 0, 0, 0, 1]];
