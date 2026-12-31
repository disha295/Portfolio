// Objects the scan can find. at/size are in room units and define the detection box.
// tall = position on portrait screens. order = when the box locks on; the dog is always last.
const objects = [
  { id: 1, key: "helmet", label: "Brilliant Builders", to: "/work/brilliant-builders", kind: "ai", at: [0, 2.4, 1.2], tall: [0.1, 2.3, 0.8], size: [2.6, 1.75, 2.4], order: 3 },
  { id: 2, key: "screen", label: "Angstrom", to: "/work/angstrom", kind: "design", at: [2.35, 4.95, -4.2], tall: [1.55, 6.1, -4.2], size: [3.7, 2.5, 0.2], order: 4 },
  { id: 3, key: "chat", label: "HR Chatbot", to: "/work/hr-chatbot", kind: "ai", at: [-1.9, 4.9, -2.4], tall: [-2.2, 5.7, -2.4], size: [2, 1.6, 0.4], order: 2 },
  { id: 4, key: "heart", label: "HeartTrend", to: "/work/hearttrend", kind: "ai", at: [4.95, 2.75, -1.2], tall: [2.5, 3.5, -1.8], size: [1.7, 1.6, 0.5], order: 5 },
  { id: 5, key: "shelf", label: "Recommender", to: "/work/recommendation-system", kind: "ai", at: [-3.9, 1.7, -2.2], tall: [-2.95, 1.7, -3], size: [2.3, 3.4, 0.9], order: 1 },
  { id: 6, key: "dog", label: "Good dog", name: "Good dog: about Disha", to: "/about", kind: "dog", at: [2.75, 1.0, 2.6], tall: [2.35, 1.0, 1.8], size: [1.7, 2.1, 1.5], order: 6 },
];

export const roomObjects = objects;

export const getRoom = (portrait) => ({
  objects: portrait ? objects.map((o) => ({ ...o, at: o.tall })) : objects,
  bounds: portrait ? { x: 4.6, y: 8, back: -4.6, front: 5 } : { x: 7.6, y: 6.8, back: -4.6, front: 6.5 },
});

export const kindColor = { ai: "rgb(var(--accent))", design: "rgb(var(--design))", dog: "rgb(var(--onNight))" };
