import { album as a, texturePath, type Photograph } from "@/lib/content/photographs";

export type UniverseMemory = Photograph & {
  title: string;
  caption: string;
  date?: string;
  texture: string;
  position: [number, number, number];
  rotation: [number, number, number];
  printHeight: number;
};

const sequence: [Photograph, string, string, number][] = [
  [a.steps, "On the steps", "I love that we both fit into this little corner of green.", 2.55],
  [a.plaid, "All bundled up", "The scarf, the sunglasses, that little tilt of your head.", 3.6],
  [a.glasses, "Pink hearts", "As if the picture needed any more.", 3.2],
  [a.bench, "Behind the shades", "A little red against all that green.", 3.4],
  [a.embrace, "In the mirror", "My favourite place to put my arms.", 4],
  [a.ribbon, "A heart in the trees", "A little window of pink.", 3],
  [a.peaks, "The view", "Mountains behind us and I’m still looking at you.", 4],
  [a.lane, "Down the lane", "That smile at the edge of the frame.", 2.4],
  [a.cheek, "Cheek to cheek", "I like us in black and white.", 3.5],
  [a.wave, "Two of a kind", "One more silly face, just for me.", 2.35],
  [a.flash, "A spark", "Even the mirror lights up.", 3.1],
  [a.lean, "Against the sky", "Two heads together under all that blue.", 3.7],
  [a.reflection, "Held close", "The smallest frame for the biggest feeling.", 3.5],
  [a.peace, "Just us", "This is how I want to remember the light.", 2.9],
];

export const universeMemories = sequence.map<UniverseMemory>(([photo, title, caption, printHeight], index) => {
  const side = index % 2 ? 1 : -1;
  return {
    ...photo, title, caption, printHeight, texture: texturePath(photo),
    position: [side * (index < 2 ? 5.25 : 3.8), index % 4 < 2 ? side : -side, 5 - index * 4.3],
    rotation: [0, -side * .15, side * .045],
  };
});
