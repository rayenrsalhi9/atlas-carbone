export interface WorldRegionItem {
  id: string;
  region: string;
  mapLabel: string;
  emissions_mt_co2: number;
  kind: 'continent' | 'international';
  /** Polygones SVG dans le repère 780x470 */
  paths: string[];
  /** Point d'ancrage sur la carte pour la ligne de rappel */
  anchor: [number, number];
  /** Position de l'étiquette de données */
  calloutPos: [number, number];
  /** Côté d'attache de la ligne de rappel */
  calloutSide: 'left' | 'right' | 'top' | 'bottom';
}

export interface WorldEmissionsDataset {
  annee: number;
  unite: string;
  regions: Array<{
    region: string;
    emissions_mt_co2: number;
  }>;
  emissions_internationales: {
    region: string;
    emissions_mt_co2: number;
  };
  total_mondial: {
    emissions_mt_co2: number;
  };
}

export const WORLD_EMISSIONS_RAW: WorldEmissionsDataset = {
  annee: 2023,
  unite: 'Mt CO2',
  regions: [
    {
      region: 'Afrique',
      emissions_mt_co2: 1316.0,
    },
    {
      region: 'Amérique du Nord',
      emissions_mt_co2: 5013.0,
    },
    {
      region: 'Amérique latine et Caraïbes',
      emissions_mt_co2: 1611.5,
    },
    {
      region: 'Asie',
      emissions_mt_co2: 21157.6,
    },
    {
      region: 'Europe',
      emissions_mt_co2: 4600.9,
    },
    {
      region: 'Océanie',
      emissions_mt_co2: 418.5,
    },
  ],
  emissions_internationales: {
    region: 'Transport maritime et aérien international',
    emissions_mt_co2: 1181.7,
  },
  total_mondial: {
    emissions_mt_co2: 35299.2,
  },
};

const WORLD_GEOMETRY: Record<
  string,
  Omit<WorldRegionItem, 'region' | 'emissions_mt_co2'>
> = {
  'Amérique du Nord': {
    id: 'amerique-nord',
    mapLabel: 'Amérique du Nord',
    kind: 'continent',
    paths: [
      // Alaska, Canada, États-Unis (jusqu'à la frontière nord du Mexique)
      'M 73 81 L 91 66 L 129 71 L 168 67 L 202 68 L 220 88 L 211 113 L 233 111 L 233 88 L 258 93 L 275 113 L 266 128 L 248 138 L 239 153 L 228 168 L 229 180 L 224 173 L 211 170 L 198 178 L 182 163 L 162 161 L 153 150 L 149 123 L 129 98 L 102 93 L 80 106 Z',
      // Groenland
      'M 280 93 L 299 81 L 339 58 L 324 39 L 269 46 L 277 71 Z',
      // Archipel arctique / Terre de Baffin
      'M 226 63 L 255 73 L 244 86 L 222 78 Z',
    ],
    anchor: [195, 132],
    calloutPos: [128, 30],
    calloutSide: 'bottom',
  },
  'Amérique latine et Caraïbes': {
    id: 'amerique-latine',
    mapLabel: 'Am. latine & Caraïbes',
    kind: 'continent',
    paths: [
      // Mexique, Amérique centrale et Amérique du Sud
      'M 162 161 L 182 163 L 198 178 L 199 193 L 213 190 L 216 196 L 225 206 L 233 217 L 244 215 L 264 222 L 285 240 L 311 257 L 304 278 L 296 298 L 278 326 L 260 355 L 252 378 L 242 354 L 244 315 L 247 285 L 234 258 L 228 240 L 235 224 L 228 218 L 213 204 L 194 196 L 174 185 Z',
      // Cuba
      'M 218 184 L 234 187 L 236 191 L 220 189 Z',
      // Hispaniola
      'M 241 191 L 251 192 L 250 196 L 240 195 Z',
    ],
    anchor: [268, 276],
    calloutPos: [118, 296],
    calloutSide: 'right',
  },
  Europe: {
    id: 'europe',
    mapLabel: 'Europe',
    kind: 'continent',
    paths: [
      // Europe continentale jusqu'à l'Oural
      'M 358 150 L 358 135 L 371 134 L 367 122 L 379 116 L 390 108 L 391 101 L 395 106 L 386 96 L 384 88 L 402 73 L 426 66 L 431 71 L 413 81 L 411 93 L 428 93 L 448 78 L 484 73 L 480 103 L 470 118 L 455 128 L 446 130 L 437 130 L 426 140 L 419 148 L 413 148 L 410 138 L 400 130 L 404 143 L 408 143 L 402 148 L 397 140 L 391 133 L 384 135 L 380 138 L 373 148 L 364 153 Z',
      // Grande-Bretagne
      'M 364 114 L 371 114 L 373 106 L 369 97 L 364 102 L 365 110 Z',
      // Irlande
      'M 356 112 L 361 111 L 361 105 L 356 107 Z',
    ],
    anchor: [408, 114],
    calloutPos: [446, 30],
    calloutSide: 'bottom',
  },
  Afrique: {
    id: 'afrique',
    mapLabel: 'Afrique',
    kind: 'continent',
    paths: [
      // Continent africain
      'M 364 156 L 393 152 L 397 162 L 421 165 L 433 166 L 444 190 L 453 212 L 468 212 L 457 237 L 448 267 L 439 304 L 426 324 L 408 328 L 402 302 L 397 272 L 391 232 L 379 227 L 360 230 L 344 205 L 346 185 L 357 168 Z',
      // Madagascar
      'M 464 274 L 466 289 L 457 304 L 455 287 Z',
    ],
    anchor: [406, 240],
    calloutPos: [436, 372],
    calloutSide: 'top',
  },
  Asie: {
    id: 'asie',
    mapLabel: 'Asie',
    kind: 'continent',
    paths: [
      // Asie continentale (Anatolie, Moyen-Orient, Asie centrale, Sibérie, Inde, Chine, Indochine)
      'M 426 143 L 441 140 L 450 140 L 456 134 L 463 128 L 473 116 L 482 98 L 486 71 L 512 61 L 564 51 L 630 63 L 699 78 L 670 93 L 663 113 L 633 108 L 623 135 L 610 153 L 604 150 L 597 145 L 592 145 L 597 165 L 582 187 L 573 210 L 564 220 L 559 210 L 564 237 L 555 220 L 550 202 L 539 187 L 521 210 L 516 222 L 508 195 L 499 182 L 479 178 L 466 170 L 477 182 L 482 187 L 455 210 L 439 170 L 441 153 L 426 150 Z',
      // Japon
      'M 624 136 L 632 140 L 629 150 L 620 155 L 617 149 L 623 142 Z',
      // Sumatra
      'M 552 232 L 565 246 L 562 250 L 548 237 Z',
      // Bornéo
      'M 574 234 L 586 236 L 584 248 L 573 246 Z',
      // Java
      'M 568 253 L 586 255 L 586 259 L 568 257 Z',
      // Philippines
      'M 594 204 L 601 208 L 600 222 L 594 219 Z',
    ],
    anchor: [556, 134],
    calloutPos: [656, 30],
    calloutSide: 'bottom',
  },
  Océanie: {
    id: 'oceanie',
    mapLabel: 'Océanie',
    kind: 'continent',
    paths: [
      // Australie
      'M 582 297 L 613 272 L 626 279 L 634 269 L 653 309 L 648 334 L 639 338 L 626 329 L 610 321 L 584 326 Z',
      // Papouasie-Nouvelle-Guinée
      'M 624 242 L 644 248 L 654 258 L 638 255 L 624 248 Z',
      // Nouvelle-Zélande
      'M 678 328 L 686 338 L 675 355 L 668 351 L 675 338 Z',
    ],
    anchor: [622, 304],
    calloutPos: [642, 416],
    calloutSide: 'top',
  },
};

export const WORLD_REGIONS: WorldRegionItem[] = [
  ...WORLD_EMISSIONS_RAW.regions
    .map((entry) => ({
      ...entry,
      ...WORLD_GEOMETRY[entry.region],
    }))
    .filter((r): r is WorldRegionItem => Boolean(r.paths?.length)),
  {
    id: 'transport-international',
    region: WORLD_EMISSIONS_RAW.emissions_internationales.region,
    mapLabel: 'Transport intl.',
    emissions_mt_co2: WORLD_EMISSIONS_RAW.emissions_internationales.emissions_mt_co2,
    kind: 'international',
    // Corridors océaniques (routes maritimes et aériennes) représentés par un jeton central dans l'Atlantique Sud
    paths: [],
    anchor: [328, 340],
    calloutPos: [224, 424],
    calloutSide: 'top',
  },
];

/** Palette 3 niveaux cohérente avec la carte Tunisie et le thème papier de l'application */
export function getWorldTone(emissionsMt: number): {
  fill: string;
  hoverFill: string;
  bandLabel: string;
} {
  if (emissionsMt >= 10000) {
    return {
      fill: '#f3c1a5',
      hoverFill: '#ebaa84',
      bandLabel: 'Élevé (> 10 000 Mt)',
    };
  }
  if (emissionsMt >= 2000) {
    return {
      fill: '#f6cd82',
      hoverFill: '#efc064',
      bandLabel: 'Intermédiaire (2 000 à 10 000 Mt)',
    };
  }
  return {
    fill: '#cfe3b2',
    hoverFill: '#bdd798',
    bandLabel: 'Modéré (< 2 000 Mt)',
  };
}
