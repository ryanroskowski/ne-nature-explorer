import type { SpeciesData } from "./types";

export interface Hazard {
  title: string;
  text: string;
}

const CALL = "call Poison Control at 1-800-222-1222 (US, free, 24 hours)";
const CALL_NOW = `If someone may have eaten it, ${CALL} right away, even if they feel fine.`;
const CALL_IF_EATEN = `If someone has eaten it, ${CALL}.`;

const words = (s: string) => new Set(s.trim().split(/\s+/));

/** Species where a small amount can kill. */
const DEADLY = words(`
  amanita-amerivirosa amanita-bisporigera amanita-magnivelaris amanita-phalloides
  amanita-suballiacea galerina-marginata gyromitra-esculenta gyromitra-venenata
  lepiota-subincarnata paxillus-involutus pholiotina-filaris pholiotina-rugosa
  aconitum-napellus aconitum-uncinatum aethusa-cynapium cicuta-bulbifera cicuta-maculata
  colchicum-autumnale conium-maculatum convallaria-majalis daphne-mezereum datura-innoxia
  datura-metel datura-stramonium datura-wrightii digitalis-ferruginea digitalis-grandiflora
  digitalis-lanata digitalis-lutea digitalis-purpurea hyoscyamus-niger ricinus-communis
  taxus-baccata taxus-canadensis taxus-cuspidata veratrum-viride
`);

/** Mushroom genera with deadly members that are easy to mix up with the rest. */
const RISKY_MUSHROOM_GENERA = words(`
  Amanita Conocybe Cortinarius Galerina Gyromitra Lepiota Pholiotina
`);

const POISONOUS_GENERA = words(`
  Chlorophyllum Clitocybe Entoloma Gymnopilus Hebeloma Inocybe Inosperma Mallocybe Omphalotus
  Paxillus Pleurocybella Pseudosperma Scleroderma Tapinella Turbinellus
  Actaea Aesculus Amianthium Andromeda Anemone Apocynum Arisaema Arum Asclepias Baptisia Buxus
  Calla Caltha Caulophyllum Celastrus Chelidonium Clematis Crotalaria Cytisus Delphinium
  Euonymus Euphorbia Frangula Galanthus Gymnocladus Hedera Helleborus Hyacinthoides Ilex
  Jacobaea Kalmia Laburnum Lantana Leucothoe Ligustrum Lobelia Lupinus Lyonia Melanthium
  Menispermum Narcissus Nicotiana Ornithogalum Packera Parthenocissus Peltandra Phytolacca
  Pieris Podophyllum Ranunculus Rhamnus Rhododendron Robinia Sanguinaria Scilla Senecio
  Symplocarpus Vinca Vincetoxicum Viscum Wisteria
`);

const POISONOUS_SPECIES = words(`
  ageratina-altissima hypholoma-fasciculare solanum-carolinense solanum-dulcamara
  solanum-nigrum solanum-rostratum
`);

const SAP_BURNS = words("Heracleum Pastinaca");

const VENOMOUS: Record<string, Hazard> = {
  snake: {
    title: "Venomous",
    text: "Keep well back and let it leave. A bite is an emergency: call 911 and get to a hospital.",
  },
  spider: {
    title: "Venomous",
    text: `Bites are rare but can be serious. If bitten, ${CALL}.`,
  },
  jelly: {
    title: "Dangerous sting",
    text: "Don't touch it, even when it's washed up on the beach. The tentacles can still sting.",
  },
};

/** The warning to show at the top of a species page, if it needs one. */
export function getHazard(species: Pick<SpeciesData, "slug" | "genus" | "group">): Hazard | null {
  const { slug, genus, group } = species;

  if (group === "fungi" || group === "plants") {
    if (DEADLY.has(slug)) {
      return { title: "Deadly poisonous", text: `Never eat any part of it. ${CALL_NOW}` };
    }
    if (group === "fungi" && RISKY_MUSHROOM_GENERA.has(genus)) {
      return {
        title: "Don't eat this or its relatives",
        text: `Some ${genus} mushrooms are deadly, and the species are easy to mix up. ${CALL_NOW}`,
      };
    }
    if (genus === "Toxicodendron") {
      return {
        title: "Don't touch",
        text: "Oil from any part of this plant can cause an itchy, blistering rash, and so can smoke from burning it. Wash skin, clothes and tools with soap and water soon after contact.",
      };
    }
    if (SAP_BURNS.has(genus)) {
      return {
        title: "Don't touch",
        text: "Sap on your skin plus sunlight can cause burns and blisters. If you touch it, wash with soap and water and keep the spot out of the sun for two days.",
      };
    }
    if (POISONOUS_GENERA.has(genus) || POISONOUS_SPECIES.has(slug)) {
      return { title: "Poisonous if eaten", text: CALL_IF_EATEN };
    }
  }
  if (group === "reptiles" && (genus === "Crotalus" || genus === "Agkistrodon")) return VENOMOUS.snake;
  if (group === "arachnids" && genus === "Latrodectus") return VENOMOUS.spider;
  if (slug === "physalia-physalis") return VENOMOUS.jelly;
  return null;
}
