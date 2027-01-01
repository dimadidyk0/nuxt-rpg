export const MAX_LEVEL = 99

export const EARLY_XP_THRESHOLDS = [0, 100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200, 4000]
export const XP_STEP_GROWTH = 2

function buildXpThresholds(): number[] {
  const thresholds = [...EARLY_XP_THRESHOLDS]

  while (thresholds.length <= MAX_LEVEL) {
    const last = thresholds.at(-1)!
    const previous = thresholds.at(-2)!

    thresholds.push(last + (last - previous) * XP_STEP_GROWTH)
  }

  return thresholds
}

export const XP_THRESHOLDS = buildXpThresholds()

export const BASE_MAX_HEALTH = 100
export const HEALTH_PER_LEVEL = 10

export const BASE_ATTACK = 0
export const ATTACK_PER_LEVEL = 1
export const ATTACK_ROLL_MAX = 10
export const ATTACK_ROLL_POWER = 5

export const BASE_CRIT_CHANCE = 0.1
export const CRIT_DAMAGE_MULTIPLIER = 2

export const BASE_DEFENSE = 0
export const DEFENSE_PER_LEVEL = 1
export const DEFENSE_SCALE = 10

export type TrainingStat = 'attack' | 'defense' | 'health'

export interface Training {
  stat: TrainingStat
  name: string
  label: string
  gain: number
  baseCost: number
  costStep: number
}

// One training gives the same bonus as one player level; the price grows with every purchase,
// keeping pace with gold income (~10 gold per kill per dungeon level)
export const TRAININGS: Record<TrainingStat, Training> = {
  attack: {
    stat: 'attack',
    name: 'Weapon drills',
    label: 'ATK',
    gain: ATTACK_PER_LEVEL,
    baseCost: 40,
    costStep: 20
  },
  defense: {
    stat: 'defense',
    name: 'Shield practice',
    label: 'DEF',
    gain: DEFENSE_PER_LEVEL,
    baseCost: 40,
    costStep: 20
  },
  health: {
    stat: 'health',
    name: 'Endurance run',
    label: 'HP',
    gain: HEALTH_PER_LEVEL,
    baseCost: 30,
    costStep: 15
  }
}

export const TRAINING_STATS = Object.keys(TRAININGS) as TrainingStat[]

export function getTrainingCost(stat: TrainingStat, timesTrained: number): number {
  const { baseCost, costStep } = TRAININGS[stat]

  return baseCost + costStep * timesTrained
}

export interface PerkEffects {
  attack: number
  defense: number
  maxHealth: number
  findChance: number
  boostDuration: number
  extraLootRolls: number
  potionMultiplier: number
  critChanceMultiplier: number
  lootMultiplier: number
  safeSearch: boolean
}

export const BASE_PERK_EFFECTS: PerkEffects = {
  attack: 0,
  defense: 0,
  maxHealth: 0,
  findChance: 0,
  boostDuration: 0,
  extraLootRolls: 0,
  potionMultiplier: 1,
  critChanceMultiplier: 1,
  lootMultiplier: 1,
  safeSearch: false
}

export type PerkId =
  | 'attack-2'
  | 'defense-2'
  | 'health-50'
  | 'find-5'
  | 'potion-x2'
  | 'long-boosts'
  | 'crit-x2'
  | 'attack-5'
  | 'health-100'
  | 'find-10'
  | 'extra-loot'
  | 'defense-5'
  | 'safe-search'
  | 'double-loot'

export interface Perk {
  id: PerkId
  name: string
  description: string
  effect: Partial<PerkEffects>
}

export const PERKS: Record<PerkId, Perk> = {
  'attack-2': {
    id: 'attack-2',
    name: 'Sharpened blade',
    description: '+2 attack',
    effect: { attack: 2 }
  },
  'defense-2': {
    id: 'defense-2',
    name: 'Thick skin',
    description: '+2 defense',
    effect: { defense: 2 }
  },
  'health-50': {
    id: 'health-50',
    name: 'Vitality',
    description: '+50 max HP',
    effect: { maxHealth: 50 }
  },
  'find-5': {
    id: 'find-5',
    name: 'Keen eye',
    description: '+5% chance to find items on kills and searches',
    effect: { findChance: 0.05 }
  },
  'potion-x2': {
    id: 'potion-x2',
    name: 'Alchemist',
    description: 'Health potions heal twice as much',
    effect: { potionMultiplier: 2 }
  },
  'long-boosts': {
    id: 'long-boosts',
    name: 'Endurance',
    description: 'Consumables last 7 levels instead of 5',
    effect: { boostDuration: 2 }
  },
  'crit-x2': {
    id: 'crit-x2',
    name: 'Precision',
    description: 'Double critical hit chance',
    effect: { critChanceMultiplier: 2 }
  },
  'attack-5': {
    id: 'attack-5',
    name: 'Brute force',
    description: '+5 attack',
    effect: { attack: 5 }
  },
  'health-100': {
    id: 'health-100',
    name: 'Giant',
    description: '+100 max HP',
    effect: { maxHealth: 100 }
  },
  'find-10': {
    id: 'find-10',
    name: 'Treasure hunter',
    description: '+10% chance to find items on kills and searches',
    effect: { findChance: 0.1 }
  },
  'extra-loot': {
    id: 'extra-loot',
    name: 'Looter',
    description: 'Monsters drop more items',
    effect: { extraLootRolls: 1 }
  },
  'defense-5': {
    id: 'defense-5',
    name: 'Iron wall',
    description: '+5 defense',
    effect: { defense: 5 }
  },
  'safe-search': {
    id: 'safe-search',
    name: 'Scavenger',
    description: 'Bodies are searched automatically and never explode',
    effect: { safeSearch: true }
  },
  'double-loot': {
    id: 'double-loot',
    name: 'Greed',
    description: 'All found gold and items are doubled',
    effect: { lootMultiplier: 2 }
  }
}

export const PERK_CHOICES: Record<number, [PerkId, PerkId]> = {
  2: ['attack-2', 'defense-2'],
  3: ['health-50', 'find-5'],
  4: ['potion-x2', 'long-boosts'],
  5: ['crit-x2', 'attack-5'],
  6: ['health-100', 'find-10'],
  7: ['attack-2', 'defense-2'],
  8: ['extra-loot', 'defense-2'],
  9: ['attack-5', 'defense-5'],
  10: ['safe-search', 'double-loot']
}

export const PERK_LEVELS = Object.keys(PERK_CHOICES).map(Number)

export function isPerkId(id: unknown): id is PerkId {
  return typeof id === 'string' && id in PERKS
}

export function combinePerkEffects(ids: PerkId[]): PerkEffects {
  return ids.reduce<PerkEffects>((total, id) => {
    const effect = PERKS[id].effect

    return {
      attack: total.attack + (effect.attack ?? 0),
      defense: total.defense + (effect.defense ?? 0),
      maxHealth: total.maxHealth + (effect.maxHealth ?? 0),
      findChance: total.findChance + (effect.findChance ?? 0),
      boostDuration: total.boostDuration + (effect.boostDuration ?? 0),
      extraLootRolls: total.extraLootRolls + (effect.extraLootRolls ?? 0),
      potionMultiplier: total.potionMultiplier * (effect.potionMultiplier ?? 1),
      critChanceMultiplier: total.critChanceMultiplier * (effect.critChanceMultiplier ?? 1),
      lootMultiplier: total.lootMultiplier * (effect.lootMultiplier ?? 1),
      safeSearch: total.safeSearch || (effect.safeSearch ?? false)
    }
  }, BASE_PERK_EFFECTS)
}
