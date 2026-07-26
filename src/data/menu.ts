// Edit this file to update menu items, names, and prices.
// Bu — DEFAULT menyu. Admin panelda o'zgartirilgan bo'lsa, brauzer xotirasidan o'qiladi.


export type MenuItem = {
  id: string;
  name: string;
  image: string;
  price: number | [number, number] | [number, number, number];
  sizeLabels?: string[];
  available?: boolean; // false = "Bugun yo'q"
  oldPrice?: number;   // chegirmadan oldingi narx
};

export type Category = {
  id: string;
  label: string;
  note?: string;
  items: MenuItem[];
};

// helper for stable IDs in defaults
const id = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const mk = (name: string, image: string, price: MenuItem["price"], extra: Partial<MenuItem> = {}): MenuItem => ({
  id: id(name) + "-" + Math.random().toString(36).slice(2, 6),
  name,
  image,
  price,
  ...extra,
});

export const defaultCategories: Category[] = [
  {
    id: "moxito",
    label: "Moxito",
    note: "Kichik / Katta",
    items: [
      mk("Orange", "/menu/orange.jpg", [15000, 20000]),
      mk("Lime", "/menu/lime.jpg", [15000, 20000]),
      mk("Tarxun", "/menu/tarxun.jpg", 35000),
      mk("Berry Moxito", "/menu/berry.jpg", [15000, 20000]),
      mk("Mangoli", "/menu/mangoli.jpg", [15000, 20000]),
      mk("Ocean", "/menu/ocean.jpg", [15000, 20000]),
      mk("Tropical", "/menu/tropical.jpg", [15000, 20000]),
      mk("Qulipnayli", "/menu/qulipnayli.jpg", [15000, 20000]),
      mk("Malinali", "/menu/malinali.jpg", [15000, 20000]),
      mk("Kivili", "/menu/kivili.jpg", [15000, 20000]),
    ],
  },
  {
    id: "muzqaymoq",
    label: "Muzqaymoq",
    items: [
      mk("Muzqaymoq (Rojok)", "/menu/ice_cone.jpg", 5000),
      mk("Muzqaymoq (Stakan)", "/menu/ice_cup.jpg", [5000, 10000]),
      mk("Muzqaymoq (Kosacha)", "/menu/ice_sundae.jpg", [10000, 15000]),
      mk("Muzqaymoq 1kg", "/menu/ice_1kg.jpg", 60000),
      mk("Bubble Waffle", "/menu/bubble_waffle.jpg", 35000),
      mk("Bubble Waffle (V)", "/menu/bubble_v.jpg", 35000),
    ],
  },
  {
    id: "lavash",
    label: "Lavash",
    items: [
      mk("Lavash", "/menu/lavash.jpg", 30000),
      mk("Sirli Lavash", "/menu/sirli_lavash.jpg", 33000),
      mk("Big Lavash", "/menu/big_lavash.jpg", 40000),
      mk("Sirli Big Lavash", "/menu/sirli_big_lavash.jpg", 45000),
    ],
  },
  {
    id: "hotdog",
    label: "Hot Dog",
    items: [
      mk("Delekates", "/menu/delekates.jpg", 10000),
      mk("Yegerskiy", "/menu/yegerskiy.jpg", 15000),
      mk("Kotletli", "/menu/kotletli.jpg", 25000),
      mk("2ta Sosiskali", "/menu/sosiskali.jpg", 13000),
      mk("Barbeque", "/menu/barbeque.jpg", 20000),
      mk("Kanadskiy", "/menu/kanadskiy.jpg", 20000),
    ],
  },
  {
    id: "burger",
    label: "Burger & Shaurma",
    items: [
      mk("Gamburger", "/menu/gamburger.jpg", 25000),
      mk("Chiz Burger", "/menu/chiz_burger.jpg", 28000),
      mk("Shaurma", "/menu/shaurma.jpg", 28000),
      mk("Big Shaurma", "/menu/big_shaurma.jpg", 35000),
      mk("Non Kabob", "/menu/non_kabob.jpg", 35000),
    ],
  },
  {
    id: "ichimliklar",
    label: "Ichimliklar",
    note: "0.5L / 1L / 1.5L",
    items: [
      mk("Suv (Hydrolife)", "/menu/suv.jpg", [8000, 12000, 15000], { sizeLabels: ["0.5L", "1L", "1.5L"] }),
      mk("Coca-Cola", "/menu/cola.jpg", [8000, 12000, 15000], { sizeLabels: ["0.5L", "1L", "1.5L"] }),
      mk("Pepsi", "/menu/pepsi.jpg", [8000, 12000, 15000], { sizeLabels: ["0.5L", "1L", "1.5L"] }),
      mk("Fanta", "/menu/fanta.jpg", [8000, 12000, 15000], { sizeLabels: ["0.5L", "1L", "1.5L"] }),
      mk("Flavis", "/menu/flavis.jpg", [8000, 12000, 15000], { sizeLabels: ["0.5L", "1L", "1.5L"] }),
    ],
  },
];

export const defaultRestaurant = {
  name: "OSIYO",
  slogan: "shakar shirin muzqaymoqlari",
  address: "Basari Fast food yonida, Movaro sotuv ofisi yonida, Termiz, Uzbekistan 190100",
  hours: "Har kuni: 10:00 — 23:00",
  phone: "+998 00 000 00 00",
  instagram: "https://www.instagram.com/osiyo_muzqaymoq_termiz?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==",
  telegram: "https://t.me/",
  maps: "https://maps.app.goo.gl/jEjLNjnSwhKc6s2M7?g_st=ic",
};

// Backwards-compat exports (for anything still importing these directly)
export const categories = defaultCategories;
export const restaurant = defaultRestaurant;
