export type EnemyId = 'skeleton'

export interface Enemy {
  id: EnemyId
  name: string
  image: string
  baseHealth: number
  healthPerLevel: number
  baseDamage: number
  damagePerLevel: number
  baseXp: number
  xpPerLevel: number
}

export const ENEMIES: Record<EnemyId, Enemy> = {
  skeleton: {
    id: 'skeleton',
    name: 'Skeleton',
    image: '/assets/images/enemies/skeleton.gif',
    baseHealth: 100,
    healthPerLevel: 10,
    baseDamage: 5,
    damagePerLevel: 1,
    baseXp: 30,
    xpPerLevel: 10
  }
}
