/**
 * Per-group browse filter configurations.
 *
 * Defines which trait filters to show in the TraitBrowser
 * and browse hub page for each taxon group.
 */

import type { TraitSchemaType } from "./types";

interface TraitFilterOption {
  value: string;
  label: string;
}

interface TraitFilterConfig {
  key: string;
  label: string;
  type: "grid" | "pills"; // grid = primary category selector, pills = secondary refinement
  options: TraitFilterOption[];
}

export interface GroupBrowseConfig {
  schemaType: TraitSchemaType;
  /** Label for the trait browse page (e.g. "Plant Type", "Bird Type") */
  traitBrowseTitle: string;
  /** Description for the trait browse page */
  traitBrowseDescription: string;
  /** Primary filter shown as a grid of cards */
  primaryFilter: TraitFilterConfig;
  /** Secondary filters shown as pill toggles in the refine panel */
  secondaryFilters: TraitFilterConfig[];
  /** Whether this group has a flower browser */
  hasFlowerBrowser: boolean;
  /** Browse hub card config */
  browseCards: {
    href: string;
    title: string;
    description: string;
    examples: string;
  }[];
}

// ============================================================
// Plant config
// ============================================================

const plantConfig: GroupBrowseConfig = {
  schemaType: "plant",
  traitBrowseTitle: "Browse by Plant Type",
  traitBrowseDescription: "Start with a growth form, then refine by leaf type, fruit, habitat, or native status.",
  primaryFilter: {
    key: "growthForm",
    label: "Growth Form",
    type: "grid",
    options: [
      { value: "tree", label: "Trees" },
      { value: "shrub", label: "Shrubs" },
      { value: "herb", label: "Herbs" },
      { value: "vine", label: "Vines" },
      { value: "grass-sedge", label: "Grasses & Sedges" },
      { value: "fern", label: "Ferns" },
      { value: "moss", label: "Mosses & Clubmosses" },
      { value: "aquatic", label: "Aquatic" },
    ],
  },
  secondaryFilters: [
    {
      key: "leafType",
      label: "Leaf Type",
      type: "pills",
      options: [
        { value: "needles", label: "Needles" },
        { value: "broad-deciduous", label: "Broad Deciduous" },
        { value: "broad-evergreen", label: "Broad Evergreen" },
        { value: "fronds", label: "Fronds" },
        { value: "blades", label: "Blades" },
        { value: "scales", label: "Scales" },
      ],
    },
    {
      key: "fruitType",
      label: "Fruit / Seed Type",
      type: "pills",
      options: [
        { value: "cone", label: "Cone" },
        { value: "berry", label: "Berry" },
        { value: "nut-acorn", label: "Nut/Acorn" },
        { value: "drupe", label: "Drupe" },
        { value: "pod", label: "Pod" },
        { value: "capsule", label: "Capsule" },
        { value: "winged-seed", label: "Winged Seed" },
        { value: "achene", label: "Achene" },
        { value: "aggregate", label: "Aggregate" },
        { value: "spore", label: "Spore" },
      ],
    },
  ],
  hasFlowerBrowser: true,
  browseCards: [
    {
      href: "/browse/traits",
      title: "Browse by Plant Type",
      description: "Trees, shrubs, herbs, ferns — filter by growth form, leaf type, fruit type, and habitat.",
      examples: "Trees with cones, Shrubs with berries, Native ferns",
    },
    {
      href: "/browse/flowers",
      title: "Browse by Flower",
      description: "Find plants by flower color, shape, and bloom season. Start with what you see.",
      examples: "Pink bell-shaped, Yellow composites, Blue spring wildflowers",
    },
    {
      href: "/browse/monthly",
      title: "Monthly Field Guide",
      description: "What's blooming, fruiting, and changing each month — based on real observation data.",
      examples: "March wildflowers, June bloom peak, October fall color",
    },
  ],
};

// ============================================================
// Shared animal secondary filters
// ============================================================

const animalSizeFilter: TraitFilterConfig = {
  key: "sizeClass",
  label: "Size",
  type: "pills",
  options: [
    { value: "tiny", label: "Tiny" },
    { value: "small", label: "Small" },
    { value: "medium", label: "Medium" },
    { value: "large", label: "Large" },
    { value: "very-large", label: "Very Large" },
  ],
};

const animalActivityFilter: TraitFilterConfig = {
  key: "activityPattern",
  label: "Activity",
  type: "pills",
  options: [
    { value: "diurnal", label: "Diurnal" },
    { value: "nocturnal", label: "Nocturnal" },
    { value: "crepuscular", label: "Crepuscular" },
    { value: "variable", label: "Variable" },
  ],
};

const animalDietFilter: TraitFilterConfig = {
  key: "dietType",
  label: "Diet",
  type: "pills",
  options: [
    { value: "herbivore", label: "Herbivore" },
    { value: "carnivore", label: "Carnivore" },
    { value: "omnivore", label: "Omnivore" },
    { value: "insectivore", label: "Insectivore" },
    { value: "filter-feeder", label: "Filter Feeder" },
    { value: "detritivore", label: "Detritivore" },
    { value: "granivore", label: "Granivore" },
    { value: "nectivore", label: "Nectivore" },
    { value: "parasitic", label: "Parasitic" },
  ],
};

// ============================================================
// Per-group animal configs
// ============================================================

function makeAnimalConfig(overrides: {
  traitBrowseTitle: string;
  traitBrowseDescription: string;
  primaryFilter: TraitFilterConfig;
  secondaryFilters?: TraitFilterConfig[];
  browseCards: GroupBrowseConfig["browseCards"];
}): GroupBrowseConfig {
  return {
    schemaType: "animal",
    hasFlowerBrowser: false,
    secondaryFilters: [animalSizeFilter, animalActivityFilter, animalDietFilter],
    ...overrides,
  };
}

const birdConfig = makeAnimalConfig({
  traitBrowseTitle: "Browse Birds",
  traitBrowseDescription: "Filter by size, diet, activity pattern, or habitat.",
  primaryFilter: {
    key: "sizeClass",
    label: "Size",
    type: "grid",
    options: [
      { value: "tiny", label: "Tiny" },
      { value: "small", label: "Small" },
      { value: "medium", label: "Medium" },
      { value: "large", label: "Large" },
      { value: "very-large", label: "Very Large" },
    ],
  },
  secondaryFilters: [animalActivityFilter, animalDietFilter],
  browseCards: [
    {
      href: "/browse/traits",
      title: "Browse by Size & Diet",
      description: "Filter birds by size, activity pattern, diet, and habitat.",
      examples: "Small insectivores, Large raptors, Nocturnal birds",
    },
    {
      href: "/browse/monthly",
      title: "Monthly Field Guide",
      description: "What's migrating, nesting, or singing each month — real observation data.",
      examples: "March arrivals, June nesting, October migration",
    },
  ],
});

const mammalConfig = makeAnimalConfig({
  traitBrowseTitle: "Browse Mammals",
  traitBrowseDescription: "Filter by size, activity pattern, diet, or habitat.",
  primaryFilter: {
    key: "sizeClass",
    label: "Size",
    type: "grid",
    options: [
      { value: "tiny", label: "Tiny" },
      { value: "small", label: "Small" },
      { value: "medium", label: "Medium" },
      { value: "large", label: "Large" },
      { value: "very-large", label: "Very Large" },
    ],
  },
  secondaryFilters: [animalActivityFilter, animalDietFilter],
  browseCards: [
    {
      href: "/browse/traits",
      title: "Browse by Size & Diet",
      description: "Filter mammals by size, activity pattern, diet, and habitat.",
      examples: "Nocturnal carnivores, Small rodents, Large herbivores",
    },
    {
      href: "/browse/monthly",
      title: "Monthly Field Guide",
      description: "What's active, hibernating, or breeding each month — real observation data.",
      examples: "Spring emergence, Summer breeding, Fall foraging",
    },
  ],
});

const reptileConfig = makeAnimalConfig({
  traitBrowseTitle: "Browse Reptiles",
  traitBrowseDescription: "Filter by size, activity pattern, diet, or habitat.",
  primaryFilter: {
    key: "sizeClass",
    label: "Size",
    type: "grid",
    options: [
      { value: "tiny", label: "Tiny" },
      { value: "small", label: "Small" },
      { value: "medium", label: "Medium" },
      { value: "large", label: "Large" },
      { value: "very-large", label: "Very Large" },
    ],
  },
  secondaryFilters: [animalActivityFilter, animalDietFilter],
  browseCards: [
    {
      href: "/browse/traits",
      title: "Browse by Size & Diet",
      description: "Filter reptiles by size, activity pattern, diet, and habitat.",
      examples: "Small lizards, Aquatic turtles, Nocturnal snakes",
    },
    {
      href: "/browse/monthly",
      title: "Monthly Field Guide",
      description: "When different reptiles are active each month — real observation data.",
      examples: "Spring emergence, Summer basking, Fall retreat",
    },
  ],
});

const amphibianConfig = makeAnimalConfig({
  traitBrowseTitle: "Browse Amphibians",
  traitBrowseDescription: "Filter by size, activity pattern, diet, or habitat.",
  primaryFilter: {
    key: "sizeClass",
    label: "Size",
    type: "grid",
    options: [
      { value: "tiny", label: "Tiny" },
      { value: "small", label: "Small" },
      { value: "medium", label: "Medium" },
      { value: "large", label: "Large" },
    ],
  },
  secondaryFilters: [animalActivityFilter, animalDietFilter],
  browseCards: [
    {
      href: "/browse/traits",
      title: "Browse by Size & Diet",
      description: "Filter amphibians by size, activity pattern, and habitat.",
      examples: "Small tree frogs, Nocturnal salamanders",
    },
    {
      href: "/browse/monthly",
      title: "Monthly Field Guide",
      description: "When different amphibians are active each month — real observation data.",
      examples: "Spring chorus, Summer breeding, Fall migration",
    },
  ],
});

const fishConfig = makeAnimalConfig({
  traitBrowseTitle: "Browse Fish",
  traitBrowseDescription: "Filter by size, activity pattern, diet, or habitat.",
  primaryFilter: {
    key: "sizeClass",
    label: "Size",
    type: "grid",
    options: [
      { value: "tiny", label: "Tiny" },
      { value: "small", label: "Small" },
      { value: "medium", label: "Medium" },
      { value: "large", label: "Large" },
      { value: "very-large", label: "Very Large" },
    ],
  },
  secondaryFilters: [animalActivityFilter, animalDietFilter],
  browseCards: [
    {
      href: "/browse/traits",
      title: "Browse by Size & Diet",
      description: "Filter fish by size, activity pattern, diet, and habitat.",
      examples: "Small freshwater, Large predators, Filter feeders",
    },
    {
      href: "/browse/monthly",
      title: "Monthly Field Guide",
      description: "Seasonal fish activity — real observation data.",
      examples: "Spring spawning, Summer abundance",
    },
  ],
});

const genericAnimalConfig = makeAnimalConfig({
  traitBrowseTitle: "Browse by Traits",
  traitBrowseDescription: "Filter by size, activity pattern, diet, or habitat.",
  primaryFilter: animalSizeFilter,
  browseCards: [
    {
      href: "/browse/traits",
      title: "Browse by Traits",
      description: "Filter by size, activity pattern, diet, and habitat.",
      examples: "Small nocturnal, Large predators, Coastal species",
    },
    {
      href: "/browse/monthly",
      title: "Monthly Field Guide",
      description: "What's active each month — real observation data.",
      examples: "Spring emergence, Summer activity peak",
    },
  ],
});

// ============================================================
// Fungus config
// ============================================================

const fungusConfig: GroupBrowseConfig = {
  schemaType: "fungus",
  traitBrowseTitle: "Browse by Fruiting Body",
  traitBrowseDescription: "Start with a fruiting body type, then refine by cap shape, substrate, or season.",
  primaryFilter: {
    key: "fruitingBodyType",
    label: "Fruiting Body",
    type: "grid",
    options: [
      { value: "cap-and-stem", label: "Cap & Stem" },
      { value: "bracket", label: "Bracket/Shelf" },
      { value: "puffball", label: "Puffball" },
      { value: "cup", label: "Cup/Disc" },
      { value: "coral", label: "Coral/Club" },
      { value: "crust", label: "Crust/Skin" },
      { value: "jelly", label: "Jelly" },
      { value: "other", label: "Other" },
    ],
  },
  secondaryFilters: [
    {
      key: "sporeStructure",
      label: "Spore Structure",
      type: "pills",
      options: [
        { value: "gills", label: "Gills" },
        { value: "pores", label: "Pores" },
        { value: "teeth", label: "Teeth" },
        { value: "smooth", label: "Smooth" },
        { value: "ridged", label: "Ridged" },
      ],
    },
    {
      key: "substrate",
      label: "Substrate",
      type: "pills",
      options: [
        { value: "soil", label: "Soil" },
        { value: "wood", label: "Wood" },
        { value: "leaf-litter", label: "Leaf Litter" },
        { value: "dung", label: "Dung" },
        { value: "moss", label: "Moss" },
      ],
    },
    {
      key: "colorPrimary",
      label: "Color",
      type: "pills",
      options: [
        { value: "white", label: "White" },
        { value: "brown", label: "Brown" },
        { value: "red", label: "Red" },
        { value: "orange", label: "Orange" },
        { value: "yellow", label: "Yellow" },
        { value: "gray", label: "Gray" },
        { value: "black", label: "Black" },
      ],
    },
  ],
  hasFlowerBrowser: false,
  browseCards: [
    {
      href: "/browse/traits",
      title: "Browse by Fruiting Body",
      description: "Cap & stem, bracket, puffball, coral — filter by shape, substrate, and color.",
      examples: "Gilled mushrooms on wood, White puffballs, Red bracket fungi",
    },
    {
      href: "/browse/monthly",
      title: "Monthly Field Guide",
      description: "When different fungi fruit each month — real observation data.",
      examples: "April morels, July boletes, September chanterelles",
    },
  ],
};

// ============================================================
// Lichen config
// ============================================================

const lichenConfig: GroupBrowseConfig = {
  schemaType: "lichen",
  traitBrowseTitle: "Browse by Growth Form",
  traitBrowseDescription: "Start with a growth form, then refine by color or substrate.",
  primaryFilter: {
    key: "growthForm",
    label: "Growth Form",
    type: "grid",
    options: [
      { value: "foliose", label: "Foliose (Leafy)" },
      { value: "crustose", label: "Crustose (Crusty)" },
      { value: "fruticose", label: "Fruticose (Shrubby)" },
      { value: "squamulose", label: "Squamulose (Scaly)" },
    ],
  },
  secondaryFilters: [
    {
      key: "colorPrimary",
      label: "Color",
      type: "pills",
      options: [
        { value: "green", label: "Green" },
        { value: "gray", label: "Gray" },
        { value: "yellow", label: "Yellow" },
        { value: "orange", label: "Orange" },
        { value: "brown", label: "Brown" },
        { value: "white", label: "White" },
        { value: "black", label: "Black" },
      ],
    },
    {
      key: "substrate",
      label: "Substrate",
      type: "pills",
      options: [
        { value: "bark", label: "Bark" },
        { value: "rock", label: "Rock" },
        { value: "soil", label: "Soil" },
        { value: "wood", label: "Wood" },
      ],
    },
  ],
  hasFlowerBrowser: false,
  browseCards: [
    {
      href: "/browse/traits",
      title: "Browse by Growth Form",
      description: "Foliose, crustose, fruticose — filter by shape, color, and substrate.",
      examples: "Green foliose on bark, Orange crustose on rock",
    },
    {
      href: "/browse/monthly",
      title: "Monthly Field Guide",
      description: "When to find lichens each month — real observation data.",
      examples: "March bark surveys, June fruiting bodies",
    },
  ],
};

// ============================================================
// Insect config
// ============================================================

const insectConfig: GroupBrowseConfig = {
  schemaType: "animal",
  traitBrowseTitle: "Browse by Type",
  traitBrowseDescription: "Start with an insect type, then refine by size, activity, or habitat.",
  primaryFilter: {
    key: "bodyType",
    label: "Insect Type",
    type: "grid",
    options: [
      { value: "butterfly", label: "Butterflies" },
      { value: "dragonfly", label: "Dragonflies" },
      { value: "bee", label: "Bees" },
      { value: "moth", label: "Moths" },
      { value: "beetle", label: "Beetles" },
      { value: "grasshopper", label: "Grasshoppers" },
    ],
  },
  secondaryFilters: [
    {
      key: "sizeClass",
      label: "Size",
      type: "pills",
      options: [
        { value: "tiny", label: "Tiny" },
        { value: "small", label: "Small" },
        { value: "medium", label: "Medium" },
        { value: "large", label: "Large" },
      ],
    },
    {
      key: "colorPattern",
      label: "Color Pattern",
      type: "pills",
      options: [
        { value: "solid", label: "Solid" },
        { value: "striped", label: "Striped" },
        { value: "spotted", label: "Spotted" },
        { value: "banded", label: "Banded" },
        { value: "iridescent", label: "Iridescent" },
      ],
    },
  ],
  hasFlowerBrowser: false,
  browseCards: [
    {
      href: "/browse/traits",
      title: "Browse by Type",
      description: "Butterflies, dragonflies, bees, beetles — filter by type, size, and habitat.",
      examples: "Large butterflies, Spotted beetles, Meadow bees",
    },
    {
      href: "/browse/monthly",
      title: "Monthly Field Guide",
      description: "When different insects are active each month — real observation data.",
      examples: "May emergence, July flight peak, September monarchs",
    },
  ],
};

// ============================================================
// Group config lookup
// ============================================================

const GROUP_BROWSE_CONFIGS: Record<string, GroupBrowseConfig> = {
  plants: plantConfig,
  fungi: fungusConfig,
  birds: birdConfig,
  mammals: mammalConfig,
  reptiles: reptileConfig,
  amphibians: amphibianConfig,
  insects: insectConfig,
  lichens: lichenConfig,
  arachnids: genericAnimalConfig,
  mollusks: genericAnimalConfig,
  fish: fishConfig,
  crustaceans: genericAnimalConfig,
  myriapods: genericAnimalConfig,
  cnidarians: genericAnimalConfig,
  echinoderms: genericAnimalConfig,
};

export function getGroupBrowseConfig(group: string): GroupBrowseConfig {
  return GROUP_BROWSE_CONFIGS[group] || plantConfig;
}

/** Common habitats shared across all groups */
export const COMMON_HABITATS = [
  "forest",
  "wetland",
  "meadow",
  "roadside",
  "alpine",
  "coastal",
  "garden",
  "freshwater",
  "urban",
];
