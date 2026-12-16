import type { ItemId } from '~/constants/items'
import {
  BOSS_ID,
  BREAKABLE_BOOSTS,
  getAbilityChance,
  POTION_BLOCK_TURNS,
  type EnemyAbility,
  getBossChance,
  getRegularEnemy,
  type EnemyId,
  type LootEntry
} from '~/constants/enemies'
import { useEnemyStore } from '~/stores/enemy'
import { usePlayerStore } from '~/stores/player'

export const DROP_GOLD_MIN_PER_LEVEL = 8
export const DROP_GOLD_MAX_PER_LEVEL = 12

export const LOOT_ROLLS_LEVEL_STEP = 10

export const SEARCH_TRAP_CHANCE = 0.2
export const SEARCH_ITEM_CHANCE = 0.15
export const SEARCH_GOLD_CHANCE = 0.35
export const SEARCH_ITEM_MAX_QUANTITY = 2
export const SEARCH_GOLD_MIN_PER_LEVEL = 5
export const SEARCH_GOLD_MAX_PER_LEVEL = 15
export const SEARCH_TRAP_DAMAGE_PER_LEVEL = 8

export interface LootItem {
  item: ItemId
  quantity: number
}

export type SearchResult =
  | { type: 'gold'; gold: number }
  | { type: 'items'; items: LootItem[] }
  | { type: 'trap'; damage: number }
  | { type: 'nothing' }

export interface DropResult {
  gold: number
  items: LootItem[]
  xp: number
}

export type Debuff =
  | { type: 'gear-broken'; item: ItemId }
  | { type: 'item-shattered'; item: ItemId }
  | { type: 'potions-blocked'; turns: number }

export type DebuffEvent = Debuff & { id: number; enemy: string }

export interface Hit {
  id: number
  damage: number
  isCrit: boolean
}

function groupItems(ids: ItemId[]): LootItem[] {
  const counts = new Map<ItemId, number>()
  for (const id of ids) counts.set(id, (counts.get(id) ?? 0) + 1)

  return [...counts].map(([item, quantity]) => ({ item, quantity }))
}

function pickWeighted(entries: LootEntry[]): LootEntry | null {
  const total = entries.reduce((sum, entry) => sum + entry.chance, 0)
  let roll = Math.random() * total

  for (const entry of entries) {
    roll -= entry.chance
    if (roll < 0) return entry
  }

  return entries.at(-1) ?? null
}

export const useDungeonStore = defineStore('dungeon', () => {
  const enemy = useEnemyStore()
  const player = usePlayerStore()

  const level = ref(1)
  const search = ref<SearchResult | null>(null)
  const drop = ref<DropResult | null>(null)
  const hit = ref<Hit | null>(null)
  const debuff = ref<DebuffEvent | null>(null)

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

  function attackEnemy() {
    if (enemy.isDead) return

    const { damage, isCrit } = player.rollAttack()

    enemy.changeHealth(-damage)
    hit.value = { id: (hit.value?.id ?? 0) + 1, damage, isCrit }
  }

  function applyAbility(ability: EnemyAbility): Debuff | null {
    switch (ability.type) {
      case 'break-gear': {
        const item = player.breakBoost(BREAKABLE_BOOSTS)
        return item ? { type: 'gear-broken', item } : null
      }
      case 'shatter-item': {
        const item = player.shatterItem()
        return item ? { type: 'item-shattered', item } : null
      }
      case 'block-potions':
        if (player.potionBlock > 0) return null
        player.blockPotions(POTION_BLOCK_TURNS)
        return { type: 'potions-blocked', turns: POTION_BLOCK_TURNS }
    }
  }

  function rollAbilities() {
    for (const ability of enemy.info.abilities) {
      if (Math.random() >= getAbilityChance(ability, level.value)) continue

      const result = applyAbility(ability)
      if (!result) continue

      debuff.value = { ...result, id: (debuff.value?.id ?? 0) + 1, enemy: enemy.info.name }
      return
    }
  }

  function enemyAttack() {
    if (enemy.isDead || player.isDead) return

    player.tickPotionBlock()
    player.takeDamage(enemy.damage)
    if (player.health.current > 0) rollAbilities()
  }

  function rollGold(minPerLevel: number, maxPerLevel: number): number {
    const min = minPerLevel * level.value
    const max = maxPerLevel * level.value
    const gold = min + Math.floor(Math.random() * (max - min + 1))

    return Math.round(gold * player.goldMultiplier * player.perkEffects.lootMultiplier)
  }

  function multiplyLoot(items: LootItem[]): LootItem[] {
    const multiplier = player.perkEffects.lootMultiplier

    return items.map(({ item, quantity }) => ({ item, quantity: quantity * multiplier }))
  }

  function rollDropItems(): LootItem[] {
    const rolls =
      1 + Math.floor((level.value - 1) / LOOT_ROLLS_LEVEL_STEP) + player.perkEffects.extraLootRolls
    const ids: ItemId[] = []

    for (let roll = 0; roll < rolls; roll++) {
      for (const entry of enemy.info.loot) {
        if (Math.random() < entry.chance + player.perkEffects.findChance) ids.push(entry.item)
      }
    }

    return multiplyLoot(groupItems(ids))
  }

  function giveItems(items: LootItem[]) {
    for (const { item, quantity } of items) player.addItem(item, quantity)
  }

  function collectDrop() {
    if (!enemy.isDead || drop.value) return

    const gold = rollGold(DROP_GOLD_MIN_PER_LEVEL, DROP_GOLD_MAX_PER_LEVEL)
    const items = rollDropItems()
    const xp = enemy.xpReward
    drop.value = { gold, items, xp }

    player.tickBoosts()
    player.addXp(xp)
    player.addGold(gold)
    giveItems(items)

    if (player.perkEffects.safeSearch) searchBody()
  }

  watch(
    () => enemy.isDead,
    (isDead) => {
      if (isDead) collectDrop()
    }
  )

  function rollSearchItems(): LootItem[] {
    const entry = pickWeighted(enemy.info.loot)
    if (!entry) return []

    const quantity = 1 + Math.floor(Math.random() * SEARCH_ITEM_MAX_QUANTITY)

    return multiplyLoot([{ item: entry.item, quantity }])
  }

  function rollSearch(): SearchResult {
    const trapChance = player.perkEffects.safeSearch ? 0 : SEARCH_TRAP_CHANCE
    const itemChance = enemy.info.loot.length
      ? SEARCH_ITEM_CHANCE + player.perkEffects.findChance
      : 0
    const roll = Math.random()

    if (roll < trapChance) {
      return { type: 'trap', damage: SEARCH_TRAP_DAMAGE_PER_LEVEL * level.value }
    }
    if (roll < trapChance + itemChance) {
      return { type: 'items', items: rollSearchItems() }
    }
    if (roll < trapChance + itemChance + SEARCH_GOLD_CHANCE) {
      return { type: 'gold', gold: rollGold(SEARCH_GOLD_MIN_PER_LEVEL, SEARCH_GOLD_MAX_PER_LEVEL) }
    }

    return { type: 'nothing' }
  }

  function searchBody() {
    if (!enemy.isDead || isSearched.value) return

    const rolled = rollSearch()
    const result: SearchResult =
      rolled.type === 'trap'
        ? { type: 'trap', damage: Math.min(rolled.damage, player.health.current - 1) }
        : rolled
    search.value = result

    if (result.type === 'gold') player.addGold(result.gold)
    if (result.type === 'items') giveItems(result.items)
    if (result.type === 'trap') player.changeHealth(-result.damage)
  }

  return {
    level,
    search,
    drop,
    hit,
    debuff,
    isSearched,
    canGoDeeper,
    //
    enter,
    goDeeper,
    attackEnemy,
    enemyAttack,
    searchBody
  }
})
