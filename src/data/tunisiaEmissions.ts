export interface TunisiaRegionData {
  id: string;
  region: string;
  consommation_gwh: number;
  emissions_mt_co2: number;
  /** Trajets SVG principaux dans le repère 640×500 */
  paths: string[];
  /** Centroïde sur la carte pour l'attache de la ligne de rappel */
  anchor: [number, number];
  /** Position de l'étiquette de rappel */
  calloutPos: [number, number];
  /** Alignement du repère par rapport à la Tunisie */
  side: 'left' | 'right';
}

export interface TunisiaEmissionsDataset {
  regions: Array<{
    region: string;
    consommation_gwh: number;
    emissions_mt_co2: number;
  }>;
  total: {
    consommation_gwh: number;
    emissions_mt_co2: number;
  };
}

export const TUNISIA_EMISSIONS_RAW: TunisiaEmissionsDataset = {
  regions: [
    {
      region: 'Grand Tunis',
      consommation_gwh: 4770,
      emissions_mt_co2: 2.77,
    },
    {
      region: 'Nord-est',
      consommation_gwh: 3174,
      emissions_mt_co2: 1.84,
    },
    {
      region: 'Nord-ouest',
      consommation_gwh: 1087,
      emissions_mt_co2: 0.63,
    },
    {
      region: 'Centre',
      consommation_gwh: 3456,
      emissions_mt_co2: 2.00,
    },
    {
      region: 'Sud-ouest',
      consommation_gwh: 1398,
      emissions_mt_co2: 0.81,
    },
    {
      region: 'Sud-est',
      consommation_gwh: 3412,
      emissions_mt_co2: 1.98,
    },
  ],
  total: {
    consommation_gwh: 17297,
    emissions_mt_co2: 10.03,
  },
};

const REGION_GEOMETRY: Record<
  string,
  Omit<TunisiaRegionData, 'region' | 'consommation_gwh' | 'emissions_mt_co2'>
> = {
  'Grand Tunis': {
    id: 'grand-tunis',
    paths: [
      'M 336 61 L 340 68 L 341 74 L 347 80 L 335 86 L 322 82 L 320 71 L 326 63 Z',
    ],
    anchor: [334, 72],
    calloutPos: [538, 66],
    side: 'right',
  },
  'Nord-est': {
    id: 'nord-est',
    paths: [
      'M 283 49 L 300 44 L 311 43 L 323 48 L 333 52 L 336 61 L 326 63 L 320 71 L 322 82 L 335 86 L 347 80 L 360 74 L 373 59 L 379 58 L 384 67 L 381 80 L 367 94 L 356 99 L 349 116 L 331 118 L 316 108 L 304 88 L 293 68 Z',
    ],
    anchor: [365, 86],
    calloutPos: [538, 148],
    side: 'right',
  },
  'Nord-ouest': {
    id: 'nord-ouest',
    paths: [
      'M 259 65 L 271 56 L 283 49 L 293 68 L 304 88 L 316 108 L 296 128 L 272 134 L 245 142 L 238 110 L 243 96 L 252 78 Z',
    ],
    anchor: [272, 98],
    calloutPos: [104, 94],
    side: 'left',
  },
  Centre: {
    id: 'centre',
    paths: [
      'M 245 142 L 272 134 L 296 128 L 316 108 L 331 118 L 349 116 L 357 133 L 367 136 L 377 152 L 384 169 L 377 186 L 364 199 L 348 214 L 328 226 L 297 222 L 268 219 L 228 216 L 238 194 L 240 174 Z',
      'M 380 194 L 390 188 L 393 193 L 383 200 Z',
    ],
    anchor: [324, 174],
    calloutPos: [538, 224],
    side: 'right',
  },
  'Sud-ouest': {
    id: 'sud-ouest',
    paths: [
      'M 228 216 L 268 219 L 297 222 L 304 248 L 306 276 L 284 312 L 262 342 L 240 330 L 226 304 L 211 282 L 195 260 L 207 238 L 217 220 Z',
    ],
    anchor: [252, 266],
    calloutPos: [98, 266],
    side: 'left',
  },
  'Sud-est': {
    id: 'sud-est',
    paths: [
      'M 297 222 L 328 226 L 329 250 L 344 263 L 361 263 L 372 269 L 382 273 L 393 286 L 405 293 L 394 312 L 378 338 L 360 363 L 348 381 L 335 399 L 320 434 L 301 469 L 291 428 L 281 382 L 270 355 L 262 342 L 284 312 L 306 276 L 304 248 Z',
      'M 364 252 L 376 250 L 380 258 L 372 263 L 363 259 Z',
    ],
    anchor: [336, 330],
    calloutPos: [538, 332],
    side: 'right',
  },
};

export const TUNISIA_REGIONS: TunisiaRegionData[] = TUNISIA_EMISSIONS_RAW.regions.map(
  (entry) => ({
    ...entry,
    ...REGION_GEOMETRY[entry.region],
  })
);

/** Retourne une teinte papier/choropleth fidèle à la palette Atlas Carbone */
export function getRegionTone(emissionsMt: number): {
  fill: string;
  hoverFill: string;
  bandLabel: string;
  badgeBg: string;
} {
  if (emissionsMt >= 2.5) {
    return {
      fill: '#f3c1a5',
      hoverFill: '#ebaa84',
      bandLabel: 'Élevé (> 2,5 Mt)',
      badgeBg: '#f3c1a5',
    };
  }
  if (emissionsMt >= 1.5) {
    return {
      fill: '#f6cd82',
      hoverFill: '#efc064',
      bandLabel: 'Intermédiaire (1,5 à 2,5 Mt)',
      badgeBg: '#f6cd82',
    };
  }
  return {
    fill: '#cfe3b2',
    hoverFill: '#bdd798',
    bandLabel: 'Modéré (< 1,5 Mt)',
    badgeBg: '#cfe3b2',
  };
}
