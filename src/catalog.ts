export const asset = (file: string) => import.meta.env.BASE_URL + file;
export const categories = ["Necklaces", "Rings", "Earrings", "Bracelets"];
export const metals = ["Yellow Gold", "Rose Gold", "White Gold"];
export const gems = ["Diamond", "Emerald", "Ruby", "Sapphire", "Pearl"];
export const tones = ["#20292a", "#063728", "#521623", "#142e52", "#59483b"];
export type Piece = {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  stones: string[];
  metals: string[];
  sizes: string[];
};
function piece(
  id: string,
  name: string,
  c: number,
  price: number,
  description: string,
  stones = ["Diamond"],
): Piece {
  return {
    id,
    name,
    category: categories[c],
    price,
    description,
    stones,
    metals: id === "solitaire" ? metals : [metals[0]],
    sizes: c === 1 ? ["5", "6", "7", "8", "9"] : c === 3 ? ["S", "M", "L"] : [],
  };
}
export const pieces = [
  piece(
    "neck",
    "Eternal Diamond Necklace",
    0,
    18400,
    "Two branches of marquise diamonds meet in a pear-shaped drop framed by a double halo.",
  ),
  piece(
    "celestial",
    "Celestial Emerald Necklace",
    0,
    22600,
    "A pool of deep green hangs from a curve of diamonds. A crisp geometric frame draws the eye to the emerald.",
    ["Emerald", "Diamond"],
  ),
  piece(
    "symphony",
    "Golden Symphony Necklace",
    0,
    9800,
    "A rhythm of sculpted gold leaves, each catching the light at a different angle.",
    [],
  ),
  piece(
    "solitaire",
    "Aurora Solitaire Ring",
    1,
    3200,
    "A single round stone sits above a fine band, leaving a little space for light beneath the setting.",
    gems.slice(0, 4),
  ),
  piece(
    "emerald",
    "Royal Emerald Ring",
    1,
    6900,
    "A rectangular emerald stands between two bright shoulders of diamond.",
    ["Emerald", "Diamond"],
  ),
  piece(
    "infinity",
    "Infinity Diamond Ring",
    1,
    2700,
    "A line of diamonds loops over polished gold in a continuous figure of eight.",
  ),
  piece(
    "earrings",
    "Celestial Diamond Drops",
    2,
    4500,
    "Pear-shaped drops hang from a small crown of marquise leaves.",
  ),
  piece(
    "pearl",
    "Pearl Reverie Earrings",
    2,
    1450,
    "A pair of luminous pearls suspended from fine gold curves.",
    ["Pearl"],
  ),
  piece(
    "hoops",
    "Golden Aura Hoops",
    2,
    1200,
    "Bold, rounded gold hoops with a mirror finish and a softly curved profile.",
    [],
  ),
  piece(
    "tennis",
    "Eternal Tennis Bracelet",
    3,
    5600,
    "A fine line of round diamonds that follows the turn of the wrist.",
  ),
  piece(
    "imperial",
    "Imperial Gold Bracelet",
    3,
    4100,
    "A broad cuff with sculpted ribs that alternate between shadow and gold.",
    [],
  ),
  piece(
    "bracelet",
    "Moonlight Diamond Bangle",
    3,
    2350,
    "Diamond leaves curl around the open ends of a slender gold stem.",
  ),
];
export const money = (v: number) =>
  v.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
export type Selection = {
  id: string;
  metal: string;
  stone: string;
  size: string;
};
export type Item = Selection & { qty: number };
export const product = (id: string) => pieces.find((p) => p.id === id)!;
export const initial = (p: Piece): Selection => ({
  id: p.id,
  metal: p.metals[0],
  stone: p.id === "solitaire" ? p.stones[0] : p.stones.join(" & "),
  size: p.sizes[0] || "",
});
export const identity = (s: Selection) =>
  [s.id, s.metal, s.stone, s.size].join("|");
export const price = (s: Selection) =>
  product(s.id).price +
  (s.id === "solitaire"
    ? [0, 150, 250][metals.indexOf(s.metal)] +
      [0, 700, 550, 450][gems.indexOf(s.stone)]
    : 0);
export const valid = (s: Item) => {
  const p = product(s?.id);
  return (
    !!p &&
    Number.isSafeInteger(s.qty) &&
    s.qty > 0 &&
    p.metals.includes(s.metal) &&
    (p.id === "solitaire"
      ? p.stones.includes(s.stone)
      : s.stone === initial(p).stone) &&
    (p.sizes.length ? p.sizes.includes(s.size) : s.size === "")
  );
};
export const care =
  "Keep each piece in a separate soft pouch. Wipe gently with a soft cloth after wear and keep pearls away from perfume.";
