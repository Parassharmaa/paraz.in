import { RESUME_DATA } from "@/data/resume-data";

type Project = (typeof RESUME_DATA.projects)[number];
type Exhibit = {
  title: Project["title"];
  object: string;
  angle: number;
  elevation: number;
  zoom: number;
};
export const exhibits = {
  computer: {
    title: "Kumoba",
    object: "Monitor",
    angle: 76,
    elevation: 28,
    zoom: 3.47,
  },
  arm: {
    title: "SO-101 Car Parking",
    object: "Robot arm",
    angle: 31,
    elevation: 26,
    zoom: 2.3,
  },
  audio: {
    title: "Aural One",
    object: "Synthesizer",
    angle: 9,
    elevation: 26,
    zoom: 3.6,
  },
  books: {
    title: "System One Eval",
    object: "Books",
    angle: 20,
    elevation: 21,
    zoom: 4,
  },
  buddy: {
    title: "Buddy",
    object: "Android phone",
    angle: 72,
    elevation: 63,
    zoom: 5.4,
  },
  mempool: {
    title: "Mempool",
    object: "Orbital lamp",
    angle: 31,
    elevation: 11,
    zoom: 4.1,
  },
  phones: {
    title: "Mimi",
    object: "Headphones",
    angle: -11,
    elevation: 9,
    zoom: 5.25,
  },
  mobile: {
    title: "Turtle",
    object: "Phone",
    angle: 11,
    elevation: 20,
    zoom: 5.1,
  },
  notes: {
    title: "CoWrite",
    object: "Notebook",
    angle: 45,
    elevation: 56,
    zoom: 4.8,
  },
  camera: {
    title: "Video Assessment for Behavioral Conditions",
    object: "Camera",
    angle: 36,
    elevation: 17,
    zoom: 4.2,
  },
  mouse: {
    title: "Phil AI: AI Cursor",
    object: "Mouse",
    angle: 61,
    elevation: 51,
    zoom: 5,
  },
  router: {
    title: "agent-fetch",
    object: "Router",
    angle: -14,
    elevation: 15,
    zoom: 4.7,
  },
  tower: {
    title: "agent-sandbox",
    object: "PC tower",
    angle: 48,
    elevation: 28,
    zoom: 3.8,
  },
} as const satisfies Record<string, Exhibit>;
export type Item = keyof typeof exhibits;
export type Action = Item | Portal | "cat" | "chair" | "lamp";
export const items = Object.keys(exhibits) as Item[];
export function projectFor(item: Item): Project {
  return RESUME_DATA.projects.find((p) => p.title === exhibits[item].title);
}

export const portals = {
  writing: { title: "Writing", angle: 73, elevation: 47, zoom: 3.2 },
  research: { title: "Research", angle: 13, elevation: 20, zoom: 4.2 },
  experience: { title: "Experience", angle: 66, elevation: 12, zoom: 4.2 },
} as const;
export type Portal = keyof typeof portals;
export const portalKeys = Object.keys(portals) as Portal[];
