export const MAX_LEVEL = 10

export const XP_THRESHOLDS = [0, 100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200, 4000]

export const BASE_MAX_HEALTH = 100
export const HEALTH_PER_LEVEL = 10

export const BASE_ATTACK = 0
export const ATTACK_PER_LEVEL = 1

export const BASE_DEFENSE = 0
export const DEFENSE_PER_LEVEL = 1
export const DEFENSE_SCALE = 10

export type PerkId = 'max-health' | 'defense'

export interface Perk {
  id: PerkId
  name: string
  description: string
}

export const PERKS: Record<PerkId, Perk> = {
  'max-health': {
    id: 'max-health',
    name: 'Vitality',
    description: '+50 max HP'
  },
  defense: {
    id: 'defense',
    name: 'Toughness',
    description: '+1 defense'
  }
}

export const PERK_MAX_HEALTH_BONUS = 50
export const PERK_DEFENSE_BONUS = 1

export const PERK_CHOICES: Record<number, [PerkId, PerkId]> = {
  2: ['max-health', 'defense'],
  5: ['max-health', 'defense'],
  10: ['max-health', 'defense']
}

export const PERK_LEVELS = Object.keys(PERK_CHOICES).map(Number)
