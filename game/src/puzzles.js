// Heist routes: start word, target word, and one clean route (used for hints and par).
// Every step on a route changes exactly one letter and stays in the dictionary.
export const PUZZLES = [
  { name: 'The Cold Vault', start: 'COLD', target: 'WARM', route: ['COLD', 'CORD', 'CARD', 'WARD', 'WARM'], note: 'Warm up the vault, one letter at a time.' },
  { name: 'Cat Burglar', start: 'CAT', target: 'DOG', route: ['CAT', 'COT', 'COG', 'DOG'], note: 'The classic three-letter getaway.' },
  { name: 'Head to Tail', start: 'HEAD', target: 'TAIL', route: ['HEAD', 'HEAL', 'TEAL', 'TELL', 'TALL', 'TAIL'], note: 'Turn the whole animal around.' },
  { name: 'Lead into Gold', start: 'LEAD', target: 'GOLD', route: ['LEAD', 'LOAD', 'GOAD', 'GOLD'], note: 'Alchemy, but only one letter deep.' },
  { name: 'Love and Hate', start: 'LOVE', target: 'HATE', route: ['LOVE', 'MOVE', 'MORE', 'MARE', 'HARE', 'HATE'], note: 'A thin line, five letters wide.' },
  { name: 'Stone to Slice', start: 'STONE', target: 'SLICE', route: ['STONE', 'SHONE', 'SHINE', 'SPINE', 'SPICE', 'SLICE'], note: 'Cut the rock down to size.' },
  { name: 'Plant the Black', start: 'PLANT', target: 'BLACK', route: ['PLANT', 'PLANK', 'BLANK', 'BLACK'], note: 'A short route through the dark.' },
  { name: 'Breadwinner', start: 'BREAD', target: 'GREAT', route: ['BREAD', 'TREAD', 'TREAT', 'GREAT'], note: 'Three moves to greatness.' },
  { name: 'Moonlight Run', start: 'MOON', target: 'STAR', route: ['MOON', 'MOOR', 'BOOR', 'BOAR', 'SOAR', 'STAR'], note: 'Reach for the stars.' },
  { name: 'Wind and Fire', start: 'WIND', target: 'FIRE', route: ['WIND', 'WINE', 'WIRE', 'FIRE'], note: 'Three moves, two elements.' },
  { name: 'Hand to Foot', start: 'HAND', target: 'FOOT', route: ['HAND', 'HARD', 'WARD', 'WORD', 'WOOD', 'WOOL', 'FOOL', 'FOOT'], note: 'The long way down the body.' },
  { name: 'Fire Escape', start: 'FIRE', target: 'COLD', route: ['FIRE', 'WIRE', 'WORE', 'WORD', 'CORD', 'COLD'], note: 'Cool the vault down.' },
];

// Deterministic daily pick: same date string, same heist, for every player.
export function dailyPuzzle(date = new Date()) {
  const key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
  let hash = 0;
  for (const ch of key) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return { puzzle: PUZZLES[hash % PUZZLES.length], key };
}
export function randomPuzzle(except) {
  let pick = PUZZLES[Math.floor(Math.random() * PUZZLES.length)];
  if (except && PUZZLES.length > 1) {
    while (pick === except) pick = PUZZLES[Math.floor(Math.random() * PUZZLES.length)];
  }
  return pick;
}
