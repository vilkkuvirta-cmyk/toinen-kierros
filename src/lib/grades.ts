import type { Grade } from "./types";

export const GRADES: Record<Grade, { label: string; short: string; stars: number; text: string; tone: string }> = {
  mint: {
    label: "Mint", short: "5A", stars: 5,
    text: "Lähes uudenveroinen. Pelattu korkeintaan muutama reikä – ei naarmuja, kulumaa tai värimuutoksia.",
    tone: "bg-ink text-white ring-ink",
  },
  near_mint: {
    label: "Near Mint", short: "4A", stars: 4,
    text: "Erinomainen kunto. Mahdollisia pieniä kosmeettisia jälkiä, joilla ei ole vaikutusta pelattavuuteen.",
    tone: "bg-neutral-700 text-white ring-neutral-700",
  },
  good: {
    label: "Hyvä", short: "3A", stars: 3,
    text: "Selviä käytön jälkiä, kuten pieniä naarmuja tai logoja. Lentää ja rullaa kuten pitääkin.",
    tone: "bg-white text-ink ring-ink",
  },
  practice: {
    label: "Harjoitus", short: "2A", stars: 2,
    text: "Näkyvää kulumaa ja värimuutoksia. Ehjiä palloja treeniin, rangelle ja vesiesteille.",
    tone: "bg-neutral-100 text-neutral-700 ring-neutral-300",
  },
};

export const GRADE_ORDER: Grade[] = ["mint", "near_mint", "good", "practice"];
