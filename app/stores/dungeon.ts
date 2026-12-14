import { useEnemyStore } from '~/stores/enemy'
import { usePlayerStore } from '~/stores/player'

export const DROP_GOLD_MIN_PER_LEVEL = 8
export const DROP_GOLD_MAX_PER_LEVEL = 12
export const DROP_POTION_CHANCE = 0.45

export const LOOT_CHANCE = 0.6
export const LOOT_GOLD_MIN_PER_LEVEL = 5
export const LOOT_GOLD_MAX_PER_LEVEL = 15

export interface LootResult {
  gold: number
}

export interface DropResult {
  gold: number
  potions: number
  xp: number
}

export const useDungeonStore = defineStore('dungeon', () => {
  const enemy = useEnemyStore()
  const player = usePlayerStore()

  const level = ref(1)
  const loot = ref<LootResult | null>(null)
  const drop = ref<DropResult | null>(null)

  const isLootSearched = computed(() => loot.value !== null)

  function startLevel(nextLevel: number) {
    level.value = nextLevel
    loot.value = null
    drop.value = null
    enemy.initMonster(nextLevel)
  }

  function enter() {
    startLevel(1)
  }
  function goDeeper() {
    if (!enemy.isDead) return

    startLevel(level.value + 1)
  }

  function rollGold(minPerLevel: number, maxPerLevel: number): number {
    const min = minPerLevel * level.value
    const max = maxPerLevel * level.value

    return min + Math.floor(Math.random() * (max - min + 1))
  }

  function collectDrop() {
    if (!enemy.isDead || drop.value) return

    const gold = rollGold(DROP_GOLD_MIN_PER_LEVEL, DROP_GOLD_MAX_PER_LEVEL)
    const potions = Math.random() < DROP_POTION_CHANCE ? 1 : 0
    const xp = enemy.xpReward
    drop.value = { gold, potions, xp }

    player.tickBoosts()
    player.addXp(xp)
    player.addGold(gold)
    if (potions > 0) player.addItem('health-potion', potions)
  }

  watch(
    () => enemy.isDead,
    (isDead) => {
      if (isDead) collectDrop()
    }
  )

  function searchLoot() {
    if (!enemy.isDead || isLootSearched.value) return

    const gold =
      Math.random() < LOOT_CHANCE ? rollGold(LOOT_GOLD_MIN_PER_LEVEL, LOOT_GOLD_MAX_PER_LEVEL) : 0
    loot.value = { gold }

    if (gold > 0) player.addGold(gold)
  }

  return {
    level,
    loot,
    drop,
    isLootSearched,
    //
    enter,
    goDeeper,
    searchLoot
  }
})
