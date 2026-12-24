// AURELIA — Crown of the Tide. World data: one coastline, nine landmarks,
// eight quests. Everything named here is drawn, labelled and reachable.
export const WORLD = { w: 4200, h: 3000, name: "AURELIA", sub: "Crown of the Tide" };

// The sea owns the west. The coast is a sine shoreline; the boat sails it,
// the horse cannot. A river runs from Mirror Lake down to the harbour.
export const coastX = (y) => 560 + Math.sin(y / 420) * 150 + Math.sin(y / 173) * 55;
export const LAKE = { x: 3180, y: 2050, rx: 430, ry: 300 };

export const LANDMARKS = [
  { id: "harbour", name: "Tidehaven Harbour", x: 980, y: 2240, icon: "⚓", kind: "town" },
  { id: "market", name: "Lantern Market", x: 1560, y: 1900, icon: "🏮", kind: "town" },
  { id: "forest", name: "Whisperpine Forest", x: 1500, y: 820, icon: "🌲", kind: "wild" },
  { id: "windmill", name: "Old Windmill", x: 2250, y: 1420, icon: "✿", kind: "mill" },
  { id: "lake", name: "Mirror Lake", x: 3180, y: 2050, icon: "◍", kind: "lake" },
  { id: "dunes", name: "Saffron Dunes", x: 3450, y: 2620, icon: "☀", kind: "wild" },
  { id: "castle", name: "Castle Aurelia", x: 3350, y: 720, icon: "♜", kind: "castle" },
  { id: "volcano", name: "Mount Cinder", x: 1150, y: 430, icon: "▲", kind: "peak" },
  { id: "lighthouse", name: "Starfall Lighthouse", x: 300, y: 1180, icon: "✦", kind: "light" },
  { id: "shrine", name: "Sky Shrine", x: 2380, y: 420, icon: "☾", kind: "shrine" },
];

// Roads the golden route follows: harbour -> market -> mill -> castle,
// with spurs to the forest, the lake and the dunes.
export const ROADS = [
  [[980, 2240], [1260, 2080], [1560, 1900], [1900, 1680], [2250, 1420], [2680, 1120], [3050, 880], [3350, 720]],
  [[1560, 1900], [1520, 1400], [1500, 820], [1280, 560], [1150, 430]],
  [[2250, 1420], [2620, 1720], [3000, 1980], [3180, 2050]],
  [[3180, 2050], [3380, 2380], [3450, 2620]],
  [[2250, 1420], [2320, 940], [2380, 420]],
  [[980, 2240], [760, 2240]],
];

export const HOUSES = [
  // Tidehaven harbour town
  { x: 900, y: 2080, w: 150, h: 110, roof: "#b84a39", wall: "#f3e2c2", label: "Harbourmaster" },
  { x: 1120, y: 2120, w: 130, h: 100, roof: "#2e6f8e", wall: "#eef0dc", label: "Sailmaker" },
  { x: 920, y: 2380, w: 140, h: 105, roof: "#7a4a8e", wall: "#f6e8d8", label: "Tide Inn" },
  { x: 1180, y: 2400, w: 120, h: 95, roof: "#c47b2d", wall: "#f3e2c2", label: "Fishmonger" },
  { x: 1300, y: 2220, w: 110, h: 90, roof: "#3f7d4e", wall: "#eef0dc", label: "Stable" },
  // Lantern Market
  { x: 1440, y: 1760, w: 140, h: 105, roof: "#b84a39", wall: "#f6e8d8", label: "Alchemist" },
  { x: 1700, y: 1800, w: 130, h: 100, roof: "#2e6f8e", wall: "#f3e2c2", label: "Bakery" },
  { x: 1460, y: 2020, w: 120, h: 95, roof: "#c47b2d", wall: "#eef0dc", label: "Smithy" },
  { x: 1720, y: 2040, w: 125, h: 95, roof: "#7a4a8e", wall: "#f6e8d8", label: "Tailor" },
  // Forest + lake + dunes cottages
  { x: 1420, y: 760, w: 115, h: 90, roof: "#3f7d4e", wall: "#e8dcc0", label: "Ranger Lodge" },
  { x: 2820, y: 1880, w: 120, h: 92, roof: "#2e6f8e", wall: "#eef0dc", label: "Lake House" },
  { x: 3300, y: 2520, w: 125, h: 92, roof: "#c47b2d", wall: "#f6e8d8", label: "Dune Trader" },
];

export const NPCS = [
  { name: "Mara", role: "Harbourmaster", x: 1010, y: 2200, hue: "#b84a39", line: "The Crown of the Tide is lost, ranger. Sail, ride, fight — bring it home." },
  { name: "Old Fen", role: "Sailmaker", x: 1130, y: 2260, hue: "#2e6f8e", line: "Your skiff rides the west sea. Press E at the dock to sail her." },
  { name: "Pippa", role: "Herbalist", x: 1580, y: 1960, hue: "#3f7d4e", line: "Tide pearls glow on the shore at dawn. Six will wake the lighthouse." },
  { name: "Bram", role: "Smith", x: 1500, y: 2080, hue: "#8a5a2b", line: "Reef wolves den in the pinewood. Keep your sword arm loose, Space to swing." },
  { name: "Sister Wren", role: "Shrine Keeper", x: 2380, y: 560, hue: "#7a4a8e", line: "Light the three braziers and the Sky Shrine will remember your name." },
  { name: "Captain Lio", role: "Ferryman", x: 820, y: 2320, hue: "#c47b2d", line: "Starfall Lighthouse stands on its own rock. Only a boat reaches it." },
  { name: "Yara", role: "Dune Trader", x: 3360, y: 2620, hue: "#d1603d", line: "Chests hide where the road bends. I sell potions, Q to drink one." },
  { name: "Tomas", role: "Miller", x: 2250, y: 1560, hue: "#5b7d3a", line: "The mill turns for every wind. The castle gate wants a golden key." },
  { name: "Elder Noor", role: "Castle Warden", x: 3220, y: 900, hue: "#44506e", line: "The Crown Warden guards the crown. Come back stronger, ranger." },
];

export const QUESTS = [
  { title: "The Lost Crown", goal: "Speak with Mara, the Harbourmaster", x: 1010, y: 2200 },
  { title: "Pearls of the Tide", goal: "Gather 6 glowing tide pearls on the shore", x: 700, y: 1900, need: 6, key: "pearls" },
  { title: "Wolves of the Pinewood", goal: "Drive off 4 reef wolves in Whisperpine Forest", x: 1500, y: 820, need: 4, key: "wolves" },
  { title: "Sail to Starfall", goal: "Sail your skiff west and light the Starfall Lighthouse", x: 300, y: 1180 },
  { title: "Three Braziers", goal: "Light the 3 shrine braziers across Aurelia", x: 2380, y: 420, need: 3, key: "braziers" },
  { title: "The Golden Key", goal: "Find the golden key in the Mirror Lake chest", x: 2920, y: 2280 },
  { title: "The Crown Warden", goal: "Defeat the Crown Warden at Castle Aurelia", x: 3350, y: 720 },
  { title: "Crown of the Tide", goal: "Carry the crown to the Sky Shrine", x: 2380, y: 420 },
];

export const PEARLS = [[700, 1900], [760, 1620], [660, 1400], [820, 2520], [720, 2720], [900, 1720], [640, 1020], [860, 2860]];
export const BRAZIERS = [[2380, 420], [1150, 560], [3450, 2480]];
export const CHESTS = [
  { x: 2920, y: 2280, gold: 120, key: true },
  { x: 1560, y: 700, gold: 60 }, { x: 3560, y: 2720, gold: 80 },
  { x: 1040, y: 1980, gold: 45 }, { x: 2680, y: 980, gold: 70 },
];
export const ENEMY_SPAWNS = [
  { kind: "wolf", x: 1380, y: 900 }, { kind: "wolf", x: 1640, y: 760 },
  { kind: "wolf", x: 1480, y: 1040 }, { kind: "wolf", x: 1720, y: 960 },
  { kind: "wolf", x: 1300, y: 700 }, { kind: "crab", x: 705, y: 1975 },
  { kind: "crab", x: 840, y: 2620 }, { kind: "crab", x: 700, y: 1780 },
  { kind: "wolf", x: 3100, y: 1100 }, { kind: "wolf", x: 2780, y: 1300 },
  { kind: "warden", x: 3350, y: 940 },
];
export const RACE_GATES = [[1560, 1900], [1900, 1680], [2250, 1420], [2620, 1720], [3000, 1980]];
