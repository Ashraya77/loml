import { album as a, texturePath } from "@/lib/content/photographs";

export const finaleContent = {
  heading: "Happy Birthday,",
  headingSecond: "my love.",
  message: "I hope you feel as loved as you are.",
  ending: "Here’s to all the photos we haven’t taken yet.",
  signature: "Always yours.",
  replay: "Relive our story",
  music: { src: "", label: "Our soundtrack" },
  portrait: a.bouquet,
  endingPhoto: a.water,
} as const;

export type FinalePhoto = {
  id: string;
  src: string;
  alt: string;
  aspect: number;
  position: [number, number, number];
  entry: [number, number, number];
  rotation: number;
};

// Earlier moments return in the heart. Keep the bouquet and final river view in reserve.
const sources = [
  a.river, a.peace, a.arms, a.steps, a.embrace, a.blue, a.sunshine, a.lean, a.meadow,
  a.glasses, a.alley, a.cheek, a.overlook, a.shadows, a.blossom, a.close, a.peaks,
  a.reflection, a.lane, a.sky, a.wave, a.cheeky, a.shoes, a.sunshine, a.arms, a.blue, a.peace,
  a.embrace, a.meadow, a.river, a.cheek, a.steps, a.close, a.overlook, a.lean, a.blossom, a.peaks, a.sky,
];

// Space the prints along the outline by eye. Sampling the parametric curve
// at equal angles bunches several photographs at the cleft and the tip.
const rightEdge = [
  [0, 1.25], [.95, 2.52], [2.2, 3.32], [3.53, 3.26], [4.54, 2.42],
  [4.86, 1.2], [4.63, .02], [4.07, -1.01], [3.22, -1.9], [2.35, -2.68],
  [1.51, -3.36], [.75, -4.05], [0, -4.9],
];
const outline = [...rightEdge, ...rightEdge.slice(1, -1).reverse().map(([x,y]) => [-x,y])];
export const outerCount = outline.length;

function heartPoint(index: number): [number, number, number] {
  if (index < outerCount) {
    const [x, y] = outline[index];
    return [x, y, (index % 5) * .14];
  }
  const inner = index - outerCount;
  const [x,y] = outline[Math.floor(inner * outerCount / (sources.length - outerCount))];
  return [x * .56, y * .54 - .64, .55 + (index % 3) * .16];
}

export const finalePhotos: FinalePhoto[] = sources.map((photo, index) => {
  const angle = index * 2.399963;
  const distance = 6.5 + (index % 6) * .85;
  return {
    ...photo,
    src: texturePath(photo),
    id: `${index}-${photo.id}`,
    position: heartPoint(index),
    entry: [Math.cos(angle) * distance, Math.sin(angle) * distance * .8, -9 - (index % 9) * 1.35],
    rotation: ((index % 7) - 3) * .055,
  };
});
