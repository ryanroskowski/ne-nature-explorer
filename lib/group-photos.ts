/**
 * One photo stands for each species group: large on the home page, small beside
 * group names in tabs, filters and lists.
 *
 * Only photos whose license allows cropping belong here (no "all rights
 * reserved", no ND). The photographers are credited on /credits.
 */
export interface GroupPhoto {
  /** iNaturalist photo folder and file extension; see groupPhotoUrl */
  base: string;
  ext: string;
  speciesSlug: string;
  speciesName: string;
  photographer: string;
  license: "CC BY" | "CC BY-NC";
  observationUrl: string;
}

export const GROUP_PHOTOS: Record<string, GroupPhoto> = {
  plants: {
    base: "https://inaturalist-open-data.s3.amazonaws.com/photos/353812234",
    ext: "jpeg",
    speciesSlug: "cypripedium-acaule",
    speciesName: "Pink Lady's Slipper",
    photographer: "Michael J. Papay",
    license: "CC BY",
    observationUrl: "https://www.inaturalist.org/observations/4758800",
  },
  birds: {
    base: "https://inaturalist-open-data.s3.amazonaws.com/photos/171481307",
    ext: "jpg",
    speciesSlug: "gavia-immer",
    speciesName: "Common Loon",
    photographer: "Christian Back",
    license: "CC BY",
    observationUrl: "https://www.inaturalist.org/observations/462608",
  },
  mammals: {
    base: "https://inaturalist-open-data.s3.amazonaws.com/photos/149580544",
    ext: "jpg",
    speciesSlug: "alces-alces",
    speciesName: "Moose",
    photographer: "winesmokesphotos",
    license: "CC BY-NC",
    observationUrl: "https://www.inaturalist.org/observations/52219308",
  },
  fungi: {
    base: "https://inaturalist-open-data.s3.amazonaws.com/photos/448681419",
    ext: "jpg",
    speciesSlug: "amanita-muscaria",
    speciesName: "Fly Agaric",
    photographer: "Borja Fierro",
    license: "CC BY",
    observationUrl: "https://www.inaturalist.org/observations/4871503",
  },
  insects: {
    base: "https://inaturalist-open-data.s3.amazonaws.com/photos/508068360",
    ext: "jpg",
    speciesSlug: "actias-luna",
    speciesName: "Luna Moth",
    photographer: "Laura Gaudette",
    license: "CC BY",
    observationUrl: "https://www.inaturalist.org/observations/282777813",
  },
  amphibians: {
    base: "https://inaturalist-open-data.s3.amazonaws.com/photos/460700742",
    ext: "jpg",
    speciesSlug: "notophthalmus-viridescens",
    speciesName: "Eastern Newt",
    photographer: "Matt Felperin",
    license: "CC BY",
    observationUrl: "https://www.inaturalist.org/observations/2780501",
  },
  reptiles: {
    base: "https://inaturalist-open-data.s3.amazonaws.com/photos/54901806",
    ext: "jpg",
    speciesSlug: "chrysemys-picta",
    speciesName: "Painted Turtle",
    photographer: "Stephen Little",
    license: "CC BY-NC",
    observationUrl: "https://www.inaturalist.org/observations/3977107",
  },
  fish: {
    base: "https://inaturalist-open-data.s3.amazonaws.com/photos/373910434",
    ext: "jpg",
    speciesSlug: "salvelinus-fontinalis",
    speciesName: "Brook Trout",
    photographer: "Bruce Deagle",
    license: "CC BY",
    observationUrl: "https://www.inaturalist.org/observations/4959608",
  },
  arachnids: {
    base: "https://inaturalist-open-data.s3.amazonaws.com/photos/23151420",
    ext: "jpg",
    speciesSlug: "argiope-aurantia",
    speciesName: "Yellow Garden Spider",
    photographer: "WanderingMogwai",
    license: "CC BY-NC",
    observationUrl: "https://www.inaturalist.org/observations/6770702",
  },
  lichens: {
    base: "https://inaturalist-open-data.s3.amazonaws.com/photos/450865015",
    ext: "jpeg",
    speciesSlug: "cladonia-cristatella",
    speciesName: "British Soldier Lichen",
    photographer: "Michael J. Papay",
    license: "CC BY",
    observationUrl: "https://www.inaturalist.org/observations/11966901",
  },
  crustaceans: {
    base: "https://inaturalist-open-data.s3.amazonaws.com/photos/75691769",
    ext: "jpg",
    speciesSlug: "homarus-americanus",
    speciesName: "American Lobster",
    photographer: "Roger Rittmaster",
    license: "CC BY",
    observationUrl: "https://www.inaturalist.org/observations/6138300",
  },
  mollusks: {
    base: "https://inaturalist-open-data.s3.amazonaws.com/photos/250636637",
    ext: "jpg",
    speciesSlug: "argopecten-irradians",
    speciesName: "Atlantic Bay Scallop",
    photographer: "bev435",
    license: "CC BY-NC",
    observationUrl: "https://www.inaturalist.org/observations/12203904",
  },
  cnidarians: {
    base: "https://inaturalist-open-data.s3.amazonaws.com/photos/112465681",
    ext: "jpeg",
    speciesSlug: "cyanea-capillata",
    speciesName: "Lion's Mane Jelly",
    photographer: "Daniel Rodrigues",
    license: "CC BY-NC",
    observationUrl: "https://www.inaturalist.org/observations/6983800",
  },
  echinoderms: {
    base: "https://inaturalist-open-data.s3.amazonaws.com/photos/26280316",
    ext: "jpg",
    speciesSlug: "asterias-rubens",
    speciesName: "Common Sea Star",
    photographer: "Ates Evirgen",
    license: "CC BY-NC",
    observationUrl: "https://www.inaturalist.org/observations/12013804",
  },
  myriapods: {
    base: "https://inaturalist-open-data.s3.amazonaws.com/photos/3489122",
    ext: "JPG",
    speciesSlug: "apheloria-virginiensis",
    speciesName: "Black-and-gold Flat Millipede",
    photographer: "Kathy Richardson",
    license: "CC BY",
    observationUrl: "https://www.inaturalist.org/observations/7041900",
  },
};

/** iNaturalist sizes: square 75px, small 240px, medium 500px, large 1024px */
export function groupPhotoUrl(
  photo: GroupPhoto,
  size: "square" | "small" | "medium" | "large"
): string {
  return `${photo.base}/${size}.${photo.ext}`;
}
