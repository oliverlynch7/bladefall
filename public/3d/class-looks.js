/* Reference-sheet wardrobe: cosmetic only; IDs and rank gates remain stable. */
(()=>{
const catalog={
 "healer":[
  {
    "name": "Springfall Novice",
    "rank": 1,
    "id": "c_healer",
    "metal": "#edbe69",
    "cloth": "#13776e",
    "leather": "#794533",
    "armor": "#ffebc5",
    "accent": "#a2ffdf",
    "inlay": "#d8f4e6",
    "lift": 1.12,
    "detail": "A linen coif, cross-stitched stole and a satchel of field dressings."
  },
  {
    "name": "Hospice Keeper",
    "rank": 5,
    "id": "c_healer_5",
    "metal": "#e1b660",
    "cloth": "#243c76",
    "leather": "#54333c",
    "armor": "#68c7c7",
    "accent": "#edfffe",
    "inlay": "#ebfbff",
    "lift": 1.25,
    "detail": "Sapphire robes and a silver crown of river reeds frame the keeper’s face."
  },
  {
    "name": "Wellspring Seraph",
    "rank": 10,
    "id": "c_healer_10",
    "metal": "#ffcd66",
    "cloth": "#fff0cd",
    "leather": "#875627",
    "armor": "#19605b",
    "accent": "#6bffe1",
    "inlay": "#fff9df",
    "lift": 1.4,
    "detail": "Gold filigree, pearl enamel and folded wings of spring glass."
  }
],
 "warrior": [
  {
   "name": "Vanguard Recruit",
   "rank": 1,
   "id": "c_warrior",
   "metal": "#ecb959",
   "cloth": "#9b2331",
   "leather": "#584332",
   "armor": "#53729c",
   "accent": "#66eeff",
   "inlay": "#84baff",
   "lift": 1.15,
   "detail": "A red field cloak and steel recruit’s armor."
  },
  {
   "name": "Cobalt Knight",
   "rank": 5,
   "id": "rank_warrior_1",
   "metal": "#e9b350",
   "cloth": "#e0e9ff",
   "leather": "#43382f",
   "armor": "#234db8",
   "accent": "#6bdfff",
   "inlay": "#a8d6ff",
   "lift": 1.15,
   "detail": "Cobalt pauldrons, gilded cheek guards and a white knight’s tabard."
  },
  {
   "name": "Immortal Vanguard",
   "rank": 10,
   "id": "rank_warrior_2",
   "metal": "#f2c664",
   "cloth": "#661b34",
   "leather": "#3d302b",
   "armor": "#233883",
   "accent": "#ffe08c",
   "inlay": "#ffdc83",
   "lift": 1.15,
   "detail": "Royal plate and two sword standards carried into battle."
  }
 ],
 "berserker": [
  {
   "name": "Wild Fighter",
   "rank": 1,
   "id": "c_berserker",
   "metal": "#c79862",
   "cloth": "#a22b20",
   "leather": "#4d3629",
   "armor": "#643431",
   "accent": "#ff9a23",
   "inlay": "#e2a76c",
   "lift": 1.15,
   "detail": "Short bronze horns and a rough hide mantle."
  },
  {
   "name": "Bloodhorn Ravager",
   "rank": 5,
   "id": "rank_berserker_1",
   "metal": "#f0d7af",
   "cloth": "#842338",
   "leather": "#302123",
   "armor": "#28202d",
   "accent": "#ff6727",
   "inlay": "#ff885c",
   "lift": 1.15,
   "detail": "Blackened horns and ivory spikes set into oxblood armor."
  },
  {
   "name": "Infernal Warchief",
   "rank": 10,
   "id": "rank_berserker_2",
   "metal": "#ffb13a",
   "cloth": "#3b142a",
   "leather": "#241d1e",
   "armor": "#86271d",
   "accent": "#ff7834",
   "inlay": "#ff6545",
   "lift": 1.15,
   "detail": "Molten seams split a mantle of volcanic rock and great hooked tusks."
  }
 ],
 "pirate": [
  {
   "name": "Freebooter",
   "rank": 1,
   "id": "c_pirate",
   "metal": "#f4b953",
   "cloth": "#a52233",
   "leather": "#513b29",
   "armor": "#283859",
   "accent": "#62f9ea",
   "inlay": "#e1c98a",
   "lift": 1.15,
   "detail": "A scarlet sash, salt-dark tricorn and captain’s patch."
  },
  {
   "name": "Tide Captain",
   "rank": 5,
   "id": "rank_pirate_1",
   "metal": "#f6c568",
   "cloth": "#139091",
   "leather": "#3c312a",
   "armor": "#175460",
   "accent": "#8afffa",
   "inlay": "#65d1d3",
   "lift": 1.15,
   "detail": "A teal naval coat with a feathered tricorn and gold fringe."
  },
  {
   "name": "Grand Admiral",
   "rank": 10,
   "id": "rank_pirate_2",
   "metal": "#f1c767",
   "cloth": "#182d40",
   "leather": "#562d32",
   "armor": "#253748",
   "accent": "#ffe09b",
   "inlay": "#ffe09b",
   "lift": 1.15,
   "detail": "A navy dress coat, service medals and a skull pennant flying from the mast."
  }
 ],
 "ninja": [
  {
   "name": "Scarlet Initiate",
   "rank": 1,
   "id": "c_ninja",
   "metal": "#9885ca",
   "cloth": "#b41539",
   "leather": "#35242a",
   "armor": "#29294e",
   "accent": "#ff526e",
   "inlay": "#e75b55",
   "lift": 1.15,
   "detail": "Crimson training wraps, a dark mask and a split scarf."
  },
  {
   "name": "Crimson Shadow",
   "rank": 5,
   "id": "rank_ninja_1",
   "metal": "#a0b9d4",
   "cloth": "#6d091e",
   "leather": "#251f28",
   "armor": "#141a29",
   "accent": "#ff3b31",
   "inlay": "#ff8270",
   "lift": 1.15,
   "detail": "Midnight armor, oxblood silk and silver-edged shoulder blades."
  },
  {
   "name": "Crimson Phantom",
   "rank": 10,
   "id": "rank_ninja_2",
   "metal": "#b6c5dd",
   "cloth": "#0e1122",
   "leather": "#211c28",
   "armor": "#93152a",
   "accent": "#ff4537",
   "inlay": "#ff5268",
   "lift": 1.15,
   "detail": "Crossed scabbards, scarlet paper seals and a reinforced shadow mask."
  }
 ],
 "bladedancer": [
  {
   "name": "Tide Duelist",
   "rank": 1,
   "id": "c_bladedancer",
   "metal": "#ffbe83",
   "cloth": "#d83375",
   "leather": "#3b4547",
   "armor": "#843d85",
   "accent": "#ff9eef",
   "inlay": "#8aceca",
   "lift": 1.15,
   "detail": "Orchid silk, gold hoops and a pair of split sashes."
  },
  {
   "name": "Silken Blade",
   "rank": 5,
   "id": "rank_bladedancer_1",
   "metal": "#f9d780",
   "cloth": "#18a293",
   "leather": "#34464b",
   "armor": "#19657a",
   "accent": "#95fff3",
   "inlay": "#bcf1df",
   "lift": 1.15,
   "detail": "Sea-green silk and flared pairs of gold-edged blades."
  },
  {
   "name": "Silk Tempest",
   "rank": 10,
   "id": "rank_bladedancer_2",
   "metal": "#ffe4a2",
   "cloth": "#243777",
   "leather": "#3c474b",
   "armor": "#8ad5e8",
   "accent": "#88fffa",
   "inlay": "#d6fff0",
   "lift": 1.15,
   "detail": "Two pleated war fans open into a sweep of pearl blades."
  }
 ],
 "reaper": [
  {
   "name": "Dusk Harvester",
   "rank": 1,
   "id": "c_reaper",
   "metal": "#b2a4d8",
   "cloth": "#181327",
   "leather": "#282231",
   "armor": "#312749",
   "accent": "#bd81ff",
   "inlay": "#b78bfa",
   "lift": 1.15,
   "detail": "A skull mask beneath a dusk hood and curved shoulder hooks."
  },
  {
   "name": "Soul Reaper",
   "rank": 5,
   "id": "rank_reaper_1",
   "metal": "#b7e7ef",
   "cloth": "#20283f",
   "leather": "#25202e",
   "armor": "#506888",
   "accent": "#52f7e9",
   "inlay": "#cf9bff",
   "lift": 1.15,
   "detail": "Cold steel hooks with turquoise spirit shards."
  },
  {
   "name": "Veil Sovereign",
   "rank": 10,
   "id": "rank_reaper_2",
   "metal": "#c7b7f7",
   "cloth": "#29163f",
   "leather": "#211b2b",
   "armor": "#9256be",
   "accent": "#dd81ff",
   "inlay": "#c987ff",
   "lift": 1.15,
   "detail": "Soul lanterns swing from twin scythe hooks above a violet mantle."
  }
 ],
 "paladin": [
  {
   "name": "Dawn Initiate",
   "rank": 1,
   "id": "c_paladin",
   "metal": "#eab54c",
   "cloth": "#2746a1",
   "leather": "#76603d",
   "armor": "#d9eaff",
   "accent": "#fff69f",
   "inlay": "#ffe5a2",
   "lift": 1.15,
   "detail": "A blue tabard, ivory plate and a winged circlet."
  },
  {
   "name": "Sun Guardian",
   "rank": 5,
   "id": "rank_paladin_1",
   "metal": "#ffe48f",
   "cloth": "#fff2cc",
   "leather": "#8b693d",
   "armor": "#e19c32",
   "accent": "#fffff6",
   "inlay": "#fff1bd",
   "lift": 1.15,
   "detail": "Gilded shield plates and a sunburst diadem."
  },
  {
   "name": "Radiant Champion",
   "rank": 10,
   "id": "rank_paladin_2",
   "metal": "#f1ce7b",
   "cloth": "#27378b",
   "leather": "#917043",
   "armor": "#fff1da",
   "accent": "#ffdd63",
   "inlay": "#fff7cd",
   "lift": 1.15,
   "detail": "Two crowned kite shields bear the light of the oath."
  }
 ],
 "monk": [
  {
   "name": "Temple Novice",
   "rank": 1,
   "id": "c_monk",
   "metal": "#ffc86c",
   "cloth": "#f59728",
   "leather": "#5b442d",
   "armor": "#ae421d",
   "accent": "#6cffee",
   "inlay": "#d9c28a",
   "lift": 1.15,
   "detail": "Saffron robes and a necklace of wooden prayer beads."
  },
  {
   "name": "Saffron Adept",
   "rank": 5,
   "id": "rank_monk_1",
   "metal": "#ffce55",
   "cloth": "#d05612",
   "leather": "#62442e",
   "armor": "#5f2020",
   "accent": "#4effc5",
   "inlay": "#eed1a0",
   "lift": 1.15,
   "detail": "Amber prayer beads drape over both shoulders."
  },
  {
   "name": "Awakened Sage",
   "rank": 10,
   "id": "rank_monk_2",
   "metal": "#d8b888",
   "cloth": "#781e27",
   "leather": "#63433c",
   "armor": "#ed6423",
   "accent": "#fff18a",
   "inlay": "#d6b0ff",
   "lift": 1.15,
   "detail": "Lotus petals unfold at the waist as prayer beads rise above them."
  }
 ],
 "ranger": [
  {
   "name": "Woodland Scout",
   "rank": 1,
   "id": "c_ranger",
   "metal": "#c59450",
   "cloth": "#183f39",
   "leather": "#4d3c29",
   "armor": "#226053",
   "accent": "#99ff85",
   "inlay": "#acd38a",
   "lift": 1.15,
   "detail": "A forest hood and a leather quiver with a feathered clasp."
  },
  {
   "name": "Verdant Warden",
   "rank": 5,
   "id": "rank_ranger_1",
   "metal": "#eac479",
   "cloth": "#82a041",
   "leather": "#403727",
   "armor": "#3a6334",
   "accent": "#d4ff78",
   "inlay": "#c0eb9f",
   "lift": 1.15,
   "detail": "Leaf-green layers and curved shoulder leaves with gilt edges."
  },
  {
   "name": "Heart of the Wild",
   "rank": 10,
   "id": "rank_ranger_2",
   "metal": "#d8bb62",
   "cloth": "#143332",
   "leather": "#3b3625",
   "armor": "#154f3d",
   "accent": "#81ffae",
   "inlay": "#b5f38b",
   "lift": 1.15,
   "detail": "Living branches, luminous new leaves and seed jewels frame the hood."
  }
 ],
 "beastmaster": [
  {
   "name": "Wild Tracker",
   "rank": 1,
   "id": "c_beastmaster",
   "metal": "#d9ac6b",
   "cloth": "#274b42",
   "leather": "#57402b",
   "armor": "#805032",
   "accent": "#86ef84",
   "inlay": "#d4b07b",
   "lift": 1.15,
   "detail": "A fanged hunting hood and layered hide mantle."
  },
  {
   "name": "Horned Keeper",
   "rank": 5,
   "id": "rank_beastmaster_1",
   "metal": "#fff0c4",
   "cloth": "#69512f",
   "leather": "#49392a",
   "armor": "#c19859",
   "accent": "#88e979",
   "inlay": "#ebcf96",
   "lift": 1.15,
   "detail": "Branching antlers and a row of ivory shoulder trophies."
  },
  {
   "name": "Greatbeast Warden",
   "rank": 10,
   "id": "rank_beastmaster_2",
   "metal": "#e3cd9e",
   "cloth": "#394d35",
   "leather": "#483425",
   "armor": "#9b845d",
   "accent": "#f1d08b",
   "inlay": "#f1d08b",
   "lift": 1.15,
   "detail": "Two watchful guardian wolves flank the great antlered headdress."
  }
 ],
 "skylancer": [
  {
   "name": "Sky Initiate",
   "rank": 1,
   "id": "c_skylancer",
   "metal": "#dfefff",
   "cloth": "#203d82",
   "leather": "#404c62",
   "armor": "#3587ae",
   "accent": "#65faff",
   "inlay": "#acdfff",
   "lift": 1.15,
   "detail": "Azure flight armor and a crested helm."
  },
  {
   "name": "Azure Wingguard",
   "rank": 5,
   "id": "rank_skylancer_1",
   "metal": "#ffd185",
   "cloth": "#99dcf9",
   "leather": "#36445d",
   "armor": "#2864ae",
   "accent": "#ecffff",
   "inlay": "#c4e8ff",
   "lift": 1.15,
   "detail": "Sky-blue plate, wing guards and paired feather crests."
  },
  {
   "name": "Celestial Lancer",
   "rank": 10,
   "id": "rank_skylancer_2",
   "metal": "#f1ce7b",
   "cloth": "#214c85",
   "leather": "#35425d",
   "armor": "#ecf2fa",
   "accent": "#94d5ff",
   "inlay": "#94d5ff",
   "lift": 1.15,
   "detail": "Layered flight feathers spread from gilded spars behind the shoulders."
  }
 ],
 "mage": [
  {
   "name": "Azure Apprentice",
   "rank": 1,
   "id": "c_mage",
   "metal": "#b8905c",
   "cloth": "#244475",
   "leather": "#353448",
   "armor": "#375996",
   "accent": "#58e9ff",
   "inlay": "#8ab9ff",
   "lift": 1.15,
   "detail": "Blue apprentice robes, gold bands and a sapphire clasp."
  },
  {
   "name": "Crystal Arcanist",
   "rank": 5,
   "id": "rank_mage_1",
   "metal": "#ffe0a2",
   "cloth": "#c5f1f6",
   "leather": "#2c3045",
   "armor": "#147690",
   "accent": "#49efff",
   "inlay": "#9dceff",
   "lift": 1.15,
   "detail": "Glacier silk, teal armor and clusters of luminous shoulder crystals."
  },
  {
   "name": "Astral Archmage",
   "rank": 10,
   "id": "rank_mage_2",
   "metal": "#f0cb7e",
   "cloth": "#341961",
   "leather": "#282c40",
   "armor": "#562897",
   "accent": "#81ffff",
   "inlay": "#a3e6ff",
   "lift": 1.15,
   "detail": "A floating grimoire and its constellation flank the archmage’s violet robes."
  }
 ],
 "pyromancer": [
  {
   "name": "Ember Apprentice",
   "rank": 1,
   "id": "c_pyromancer",
   "metal": "#ff9822",
   "cloth": "#41172d",
   "leather": "#49302b",
   "armor": "#952233",
   "accent": "#ffdf62",
   "inlay": "#ff9a47",
   "lift": 1.15,
   "detail": "Ember robes and a bronze flame crest."
  },
  {
   "name": "Flame Adept",
   "rank": 5,
   "id": "rank_pyromancer_1",
   "metal": "#ffad32",
   "cloth": "#d1480b",
   "leather": "#302325",
   "armor": "#242034",
   "accent": "#ffe777",
   "inlay": "#ffc15b",
   "lift": 1.15,
   "detail": "Obsidian pauldrons split by molten seams above a blaze-orange robe."
  },
  {
   "name": "Phoenix Sovereign",
   "rank": 10,
   "id": "rank_pyromancer_2",
   "metal": "#f2bd62",
   "cloth": "#640924",
   "leather": "#251d24",
   "armor": "#ec3b0d",
   "accent": "#ffea5a",
   "inlay": "#ffad37",
   "lift": 1.15,
   "detail": "A bright double mantle of phoenix fire rises from the shoulders."
  }
 ],
 "stormcaller": [
  {
   "name": "Storm Adept",
   "rank": 1,
   "id": "c_stormcaller",
   "metal": "#afdeff",
   "cloth": "#453478",
   "leather": "#353045",
   "armor": "#344682",
   "accent": "#74ffff",
   "inlay": "#bda9ff",
   "lift": 1.15,
   "detail": "Indigo robes with silver lightning forks."
  },
  {
   "name": "Thunder Herald",
   "rank": 5,
   "id": "rank_stormcaller_1",
   "metal": "#e5f3ff",
   "cloth": "#8b64cf",
   "leather": "#302b43",
   "armor": "#303159",
   "accent": "#ffe85e",
   "inlay": "#b8d5ff",
   "lift": 1.15,
   "detail": "Violet armor and golden bolts leap between shoulder conductors."
  },
  {
   "name": "Tempest Crown",
   "rank": 10,
   "id": "rank_stormcaller_2",
   "metal": "#b5cbff",
   "cloth": "#1a1f4f",
   "leather": "#29293d",
   "armor": "#5742aa",
   "accent": "#63efff",
   "inlay": "#9bdcff",
   "lift": 1.15,
   "detail": "Two storm crystals discharge branching bolts of cyan lightning."
  }
 ],
 "warlock": [
  {
   "name": "Ruby Pactbinder",
   "rank": 1,
   "id": "c_warlock",
   "metal": "#d9965d",
   "cloth": "#321743",
   "leather": "#302129",
   "armor": "#5d287f",
   "accent": "#f979ff",
   "inlay": "#f28a9d",
   "lift": 1.15,
   "detail": "Amethyst robes and a dark pair of pact horns."
  },
  {
   "name": "Crimson Covenant",
   "rank": 5,
   "id": "rank_warlock_1",
   "metal": "#efac62",
   "cloth": "#351321",
   "leather": "#291e27",
   "armor": "#8e1832",
   "accent": "#ff4c42",
   "inlay": "#ff8caa",
   "lift": 1.15,
   "detail": "Crimson vestments and faceted ruby seals set in black armor."
  },
  {
   "name": "Eclipse Sovereign",
   "rank": 10,
   "id": "rank_warlock_2",
   "metal": "#e9b2a0",
   "cloth": "#29102e",
   "leather": "#241c25",
   "armor": "#7d2460",
   "accent": "#ff6df2",
   "inlay": "#ff729d",
   "lift": 1.15,
   "detail": "Watchful eyes open across a pair of dark, jewel-tipped wings."
  }
 ],
 "necromancer": [
  {
   "name": "Bone Scholar",
   "rank": 1,
   "id": "c_necromancer",
   "metal": "#c5c69b",
   "cloth": "#162a37",
   "leather": "#38332c",
   "armor": "#235043",
   "accent": "#49ffab",
   "inlay": "#9dd7b0",
   "lift": 1.15,
   "detail": "Bone ribs and skull clasps over dark green cloth."
  },
  {
   "name": "Gravebinder",
   "rank": 5,
   "id": "rank_necromancer_1",
   "metal": "#e4d7a8",
   "cloth": "#305043",
   "leather": "#302f28",
   "armor": "#cec39c",
   "accent": "#72ffb0",
   "inlay": "#95efbb",
   "lift": 1.15,
   "detail": "An ivory mantle with a jade skull crest and bone spurs."
  },
  {
   "name": "Sovereign of Souls",
   "rank": 10,
   "id": "rank_necromancer_2",
   "metal": "#eee3bf",
   "cloth": "#1c302a",
   "leather": "#302f27",
   "armor": "#cfc5a5",
   "accent": "#9dffbe",
   "inlay": "#9dffbe",
   "lift": 1.15,
   "detail": "Six ancestral skulls drift beside the robes, trailing jade spirit fire."
  }
 ],
 "chronomancer": [
  {
   "name": "Hour Keeper",
   "rank": 1,
   "id": "c_chronomancer",
   "metal": "#f9b94c",
   "cloth": "#1a5762",
   "leather": "#403b30",
   "armor": "#724327",
   "accent": "#83ffff",
   "inlay": "#8be4e0",
   "lift": 1.15,
   "detail": "A brass clock clasp, a lens hat and a simple winding gear."
  },
  {
   "name": "Clockwork Seer",
   "rank": 5,
   "id": "rank_chronomancer_1",
   "metal": "#ffd782",
   "cloth": "#1e8d86",
   "leather": "#39382e",
   "armor": "#b86928",
   "accent": "#8cffef",
   "inlay": "#a0f2e8",
   "lift": 1.15,
   "detail": "Brass shoulder gears and a turquoise clockwork collar."
  },
  {
   "name": "Master of Hours",
   "rank": 10,
   "id": "rank_chronomancer_2",
   "metal": "#f4cf7f",
   "cloth": "#122747",
   "leather": "#3a382b",
   "armor": "#16756f",
   "accent": "#85ffe6",
   "inlay": "#a1f8ff",
   "lift": 1.15,
   "detail": "A working clock on the cape drives two pairs of counter-rotating gears."
  }
 ]
};
const css=document.createElement('style');css.textContent='@media(max-width:650px){.class-look-card #lookPreview{height:220px!important}.class-look-card{padding:14px!important}.class-look-card #lookChoices .bigbtn{padding:10px!important}}';document.head.appendChild(css);
const valid=v=>v===1||v===2?v:0;
function tier(meta,c){const n=valid(meta?.classLooks?.[c]);const cs=meta?.classes?.[c];return (window.BFPrestige?.earned(cs)||cs?.rank||1)>=(catalog[c]?.[n]?.rank||1)?n:0;}
window.BFClassLooks={catalog,valid,tier,palette:(c,n)=>catalog[c]?.[valid(n)]};
})();
