export const HORSE_NAMES = [
  "Ada Lovelace",
  "Grace Hopper",
  "Katherine Johnson",
  "Dorothy Vaughan",
  "Mary Jackson",
  "Margaret Hamilton",
  "Joan Clarke",
  "Hedy Lamarr",
  "Annie Easley",
  "Radia Perlman",
  "Barbara Liskov",
  "Evelyn Boyd",
  "Sophie Wilson",
  "Karen Sparck",
  "Frances Allen",
  "Elizabeth Feinler",
  "Jean Sammet",
  "Adele Goldberg",
  "Erna Schneider",
  "Shafi Goldwasser",
];

export const HORSE_COLORS = [
  "#e4572e",
  "#17bebb",
  "#ffc914",
  "#2e86ab",
  "#7f2ccb",
  "#76b041",
  "#ef476f",
  "#06d6a0",
  "#8d6e63",
  "#f77f00",
  "#3d348b",
  "#c1121f",
  "#118ab2",
  "#9c6644",
  "#43aa8b",
  "#ff6b6b",
  "#577590",
  "#b56576",
  "#5f0f40",
  "#0081a7",
];

export function createHorsePool() {
  return HORSE_NAMES.map((name, index) => {
    // Keep ids stable while names and colors stay matched by their array position.
    const horseNumber = index + 1;
    // Generate an inclusive condition score from 35 to 100 for each new tournament card.
    const condition = 35 + Math.floor(Math.random() * 66);

    return {
      id: `horse-${horseNumber}`,
      name,
      color: HORSE_COLORS[index],
      condition,
    };
  });
}
