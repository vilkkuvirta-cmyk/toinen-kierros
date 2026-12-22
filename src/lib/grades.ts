import type { Grade } from "./types";

export const GRADES: Record<Grade, { label: string; short: string; stars: number; text: string; tone: string }> = {
  mint: {
    label: "Erinomainen", short: "5A/4A", stars: 5,
    text: "Lähes uudenveroinen tai erinomainen kunto. Korkeintaan pieniä kosmeettisia jälkiä, jotka eivät vaikuta peliin.",
    tone: "bg-ink text-white ring-ink",
  },
  good: {
    label: "Hyvä", short: "3A", stars: 3,
    text: "Selviä käytön jälkiä, kuten pieniä naarmuja tai logoja. Lentää ja rullaa kuten pitääkin.",
    tone: "bg-white text-ink ring-ink",
  },
  practice: {
    label: "Harjoitus", short: "2A/1A", stars: 2,
    text: "Näkyvää kulumaa ja värimuutoksia. Ehjiä palloja treeniin, rangelle ja vesiesteille.",
    tone: "bg-neutral-100 text-neutral-700 ring-neutral-300",
  },
};

export const GRADE_ORDER: Grade[] = ["mint", "good", "practice"];
