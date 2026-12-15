import { album as a } from "@/lib/content/photographs";
export type EyesPhoto = {
  id: string;
  src: string;
  alt: string;
  caption?: string;
  aspect: number;
  placement: string;
  depth: number;
  monochrome?: boolean;
};

export const eyesCopy = {
  eyebrow: "Through my eyes",
  heading: "If only you could see yourself the way I see you.",
  spotlight: "I love that smile.",
};

export const eyesPhotos: EyesPhoto[] = [
  { ...a.branches, caption: "The light always finds you.", placement: "introOne", depth: .3 },
  { ...a.pink, caption: "A face I could look at forever.", placement: "introTwo", depth: .52 },
  { ...a.flare, placement: "introThree", depth: .23 },
  { ...a.floral, caption: "Even the quiet looks beautiful on you.", placement: "spreadOne", depth: .44 },
  { ...a.crimson, caption: "A little bit of red.", placement: "spreadTwo", depth: .64 },
  { ...a.curtains, placement: "spreadThree", depth: .35 },
  { ...a.silver, caption: "A little bit of wonder, wherever you go.", placement: "spreadFour", depth: .55 },
  { ...a.tilt, placement: "spreadFive", depth: .26 },
  { ...a.navy, caption: "Still my favourite view.", placement: "spotlight", depth: .1 },
  { ...a.light, caption: "The softness you bring into the world.", placement: "afterOne", depth: .48 },
  { ...a.curls, placement: "afterTwo", depth: .33 },
  { ...a.denim, caption: "Just you in blue jeans.", placement: "afterThree", depth: .6 },
  { ...a.rose, placement: "afterFour", depth: .27 },
  { ...a.deer, caption: "All the little ways you shine.", placement: "afterFive", depth: .5 },
];
