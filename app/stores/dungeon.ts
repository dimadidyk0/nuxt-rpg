import { BOSS_ID, getBossChance, getRegularEnemy, type EnemyId } from '~/constants/enemies'
import { useEnemyStore } from '~/stores/enemy'
import { usePlayerStore } from '~/stores/player'

export const DROP_GOLD_MIN_PER_LEVEL = 8
export const DROP_GOLD_MAX_PER_LEVEL = 12
export const DROP_POTION_CHANCE = 0.45

export const SEARCH_GOLD_CHANCE = 0.5
export const SEARCH_TRAP_CHANCE = 0.25
export const SEARCH_GOLD_MIN_PER_LEVEL = 5
export const SEARCH_GOLD_MAX_PER_LEVEL = 15
export const SEARCH_TRAP_DAMAGE_PER_LEVEL = 8

export type SearchResult =
  { type: 'gold'; gold: number } | { type: 'trap'; damage: number } | { type: 'nothing' }

export interface DropResult {
  gold: number
  potions: number
  xp: number
}

export const useDungeonStore = defineStore('dungeon', () => {
  const enemy = useEnemyStore()
  const player = usePlayerStore()

  const level = ref(1)
  const search = ref<SearchResult | null>(null)
  const drop = ref<DropResult | null>(null)

  const isSearched = computed(() => search.value !== null)

  const canGoDeeper = computed(() => enemy.isDead && !enemy.info.isBoss)

  function pickEnemy(nextLevel: number): EnemyId {
    if (Math.random() < getBossChance(nextLevel)) return BOSS_ID

    return getRegularEnemy(nextLevel)
  }

  function startLevel(nextLevel: number) {
    level.value = nextLevel
    search.value = null
    drop.value = null
    enemy.initMonster(nextLevel, pickEnemy(nextLevel))
  }

  function enter() {
    startLevel(1)
  }
  function goDeeper() {
    if (!canGoDeeper.value) return

    startLevel(level.value + 1)
  }

  function rollGold(minPerLevel: number, maxPerLevel: number): number {
    const min = minPerLevel * level.value
    const max = maxPerLevel * level.value
    const gold = min + Math.floor(Math.random() * (max - min + 1))

    return Math.round(gold * player.goldMultiplier)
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

  function rollSearch(): SearchResult {
    const roll = Math.random()

    if (roll < SEARCH_GOLD_CHANCE) {
      return { type: 'gold', gold: rollGold(SEARCH_GOLD_MIN_PER_LEVEL, SEARCH_GOLD_MAX_PER_LEVEL) }
    }
    if (roll < SEARCH_GOLD_CHANCE + SEARCH_TRAP_CHANCE) {
      return { type: 'trap', damage: SEARCH_TRAP_DAMAGE_PER_LEVEL * level.value }
    }

    return { type: 'nothing' }
  }

  function searchBody() {
    if (!enemy.isDead || isSearched.value) return

    const result = rollSearch()
    search.value = result

    if (result.type === 'gold') player.addGold(result.gold)
    if (result.type === 'trap') player.changeHealth(-result.damage)
  }

  return {
    level,
    search,
    drop,
    isSearched,
    canGoDeeper,
    //
    enter,
    goDeeper,
    searchBody
  }
})
