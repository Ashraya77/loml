import { album as a, type Photograph } from "@/lib/content/photographs";

type Chapter = {
  number: string;
  title: string;
  message: string;
  photos: (Photograph & { note?: string })[];
};

export const storyChapters: Chapter[] = [
  {
    number: "01", title: "Lumbini, Nepal",
    message: "This is where we began. I look at these photos now and wish I could show us what came next.",
    photos: [a.canopy, a.flags, a.pond],
  },
  {
    number: "02", title: "The Little Moments",
    message: "Two pairs of shoes. Two shadows. Even when I can’t see our faces, I know it’s us.",
    photos: [{ ...a.shoes, note: "side by side" }, a.meadow, a.laces, a.shadows],
  },
  {
    number: "03", title: "Out in the Sun",
    message: "I love how the two of us look in that light.",
    photos: [
      { ...a.alley, note: "The two of us" },
      { ...a.blue, note: "Under all that blue" },
      { ...a.overlook, note: "Above the hills" },
      { ...a.blossom, note: "In bloom" },
    ],
  },
  {
    number: "04", title: "Still Choosing You",
    message: "Of all the views, this is the one I’d keep.",
    photos: [a.sky],
  },
];
