import type { BoostType, ItemId } from '~/constants/items'

export interface LootEntry {
  item: ItemId
  chance: number
}

export type EnemyAbilityType = 'break-gear' | 'block-potions' | 'shatter-item'

export interface EnemyAbility {
  type: EnemyAbilityType
  baseChance: number
  chancePerLevel: number
  maxChance: number
}

export const BREAKABLE_BOOSTS: BoostType[] = ['defense', 'attack']
export const POTION_BLOCK_TURNS = 3

export function getAbilityChance(ability: EnemyAbility, level: number): number {
  return Math.min(ability.maxChance, ability.baseChance + ability.chancePerLevel * (level - 1))
}

export type EnemyId = 'skeleton' | 'shadow' | 'demon' | 'dark-knight'

export interface Enemy {
  id: EnemyId
  name: string
  image: string
  minLevel: number
  isBoss: boolean
  baseHealth: number
  healthPerLevel: number
  baseDamage: number
  damagePerLevel: number
  baseXp: number
  xpPerLevel: number
  loot: LootEntry[]
  abilities: EnemyAbility[]
}

export const ENEMIES: Record<EnemyId, Enemy> = {
  skeleton: {
    id: 'skeleton',
    name: 'Skeleton',
    image: '/assets/images/enemies/skeleton.gif',
    minLevel: 1,
    isBoss: false,
    baseHealth: 100,
    healthPerLevel: 10,
    baseDamage: 8,
    damagePerLevel: 2,
    baseXp: 30,
    xpPerLevel: 10,
    loot: [
      { item: 'health-potion', chance: 0.35 },
      { item: 'shield', chance: 0.1 }
    ],
    abilities: [{ type: 'break-gear', baseChance: 0.15, chancePerLevel: 0.01, maxChance: 0.4 }]
  },
  shadow: {
    id: 'shadow',
    name: 'Shadow',
    image: '/assets/images/enemies/shadow.svg',
    minLevel: 2,
    isBoss: false,
    baseHealth: 140,
    healthPerLevel: 12,
    baseDamage: 12,
    damagePerLevel: 2,
    baseXp: 50,
    xpPerLevel: 12,
    loot: [
      { item: 'health-potion', chance: 0.3 },
      { item: 'clover', chance: 0.1 },
      { item: 'sword', chance: 0.1 }
    ],
    abilities: [{ type: 'block-potions', baseChance: 0.2, chancePerLevel: 0.01, maxChance: 0.5 }]
  },
  demon: {
    id: 'demon',
    name: 'Demon',
    image: '/assets/images/enemies/demon.svg',
    minLevel: 3,
    isBoss: false,
    baseHealth: 200,
    healthPerLevel: 15,
    baseDamage: 16,
    damagePerLevel: 3,
    baseXp: 80,
    xpPerLevel: 15,
    loot: [
      { item: 'health-potion', chance: 0.3 },
      { item: 'clover', chance: 0.15 },
      { item: 'immortality-potion', chance: 0.05 }
    ],
    abilities: [{ type: 'shatter-item', baseChance: 0.1, chancePerLevel: 0.01, maxChance: 0.35 }]
  },
  'dark-knight': {
    id: 'dark-knight',
    name: 'Dark Knight',
    image: '/assets/images/enemies/dark-knight.svg',
    minLevel: 30,
    isBoss: true,
    baseHealth: 600,
    healthPerLevel: 20,
    baseDamage: 35,
    damagePerLevel: 3,
    baseXp: 500,
    xpPerLevel: 0,
    loot: [],
    abilities: [
      { type: 'break-gear', baseChance: 0.3, chancePerLevel: 0.01, maxChance: 0.6 },
      { type: 'block-potions', baseChance: 0.3, chancePerLevel: 0.01, maxChance: 0.6 },
      { type: 'shatter-item', baseChance: 0.25, chancePerLevel: 0.01, maxChance: 0.5 }
    ]
  }
}

export const BOSS_ID: EnemyId = 'dark-knight'
export const BOSS_BASE_CHANCE = 0.1
export const BOSS_CHANCE_PER_LEVEL = 0.1

export function getBossChance(level: number): number {
  const { minLevel } = ENEMIES[BOSS_ID]
  if (level < minLevel) return 0

  return Math.min(1, BOSS_BASE_CHANCE + (level - minLevel) * BOSS_CHANCE_PER_LEVEL)
}

export interface SpawnBand {
  maxLevel: number
  weights: Partial<Record<EnemyId, number>>
}

export const SPAWN_BANDS: SpawnBand[] = [
  { maxLevel: 10, weights: { skeleton: 70, shadow: 20, demon: 10 } },
  { maxLevel: 20, weights: { skeleton: 20, shadow: 60, demon: 20 } },
  { maxLevel: Infinity, weights: { skeleton: 10, shadow: 30, demon: 60 } }
]

export function getSpawnWeights(level: number): [EnemyId, number][] {
  const band = SPAWN_BANDS.find((spawnBand) => level <= spawnBand.maxLevel) ?? SPAWN_BANDS.at(-1)!

  return (Object.entries(band.weights) as [EnemyId, number][]).filter(
    ([id, weight]) => weight > 0 && !ENEMIES[id].isBoss && ENEMIES[id].minLevel <= level
  )
}

export function getRegularEnemy(level: number, roll = Math.random()): EnemyId {
  const weights = getSpawnWeights(level)
  const total = weights.reduce((sum, [, weight]) => sum + weight, 0)

  let threshold = roll * total
  for (const [id, weight] of weights) {
    threshold -= weight
    if (threshold < 0) return id
  }

  return weights.at(-1)?.[0] ?? 'skeleton'
}
