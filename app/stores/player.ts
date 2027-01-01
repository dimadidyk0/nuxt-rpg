import { ATTACK_BOOSTS, ITEMS, LEVEL_BOOSTS, type BoostType, type ItemId } from '~/constants/items'
import {
  ATTACK_PER_LEVEL,
  ATTACK_ROLL_MAX,
  ATTACK_ROLL_POWER,
  BASE_ATTACK,
  BASE_CRIT_CHANCE,
  BASE_DEFENSE,
  BASE_MAX_HEALTH,
  combinePerkEffects,
  CRIT_DAMAGE_MULTIPLIER,
  DEFENSE_PER_LEVEL,
  DEFENSE_SCALE,
  getTrainingCost,
  HEALTH_PER_LEVEL,
  isPerkId,
  MAX_LEVEL,
  PERK_CHOICES,
  PERK_LEVELS,
  PERKS,
  TRAININGS,
  XP_THRESHOLDS,
  type PerkId,
  type TrainingStat
} from '~/constants/progression'

export interface ActiveBoost {
  item: ItemId
  amount: number
  remaining: number
}

export interface AttackRoll {
  damage: number
  isCrit: boolean
}

export type PlayerPhase = 'alive' | 'dead' | 'respawned'

interface PlayerState {
  health: {
    current: number
    max: number
  }
  gold: number
  inventory: Partial<Record<ItemId, number>>
  xp: number
  level: number
  perks: Partial<Record<number, PerkId>>
  training: Record<TrainingStat, number>
}

function createInitialState(): PlayerState {
  return {
    health: {
      current: BASE_MAX_HEALTH,
      max: BASE_MAX_HEALTH
    },
    gold: 30,
    inventory: {
      shield: 2,
      'health-potion': 5
    },
    xp: 0,
    level: 0,
    perks: {},
    training: { attack: 0, defense: 0, health: 0 }
  }
}

export const usePlayerStore = defineStore(
  'player',
  () => {
    const initialState = createInitialState()

    const health = ref(initialState.health)
    const gold = ref(initialState.gold)
    const inventory = ref(initialState.inventory)
    const xp = ref(initialState.xp)
    const level = ref(initialState.level)
    const perks = ref(initialState.perks)
    const training = ref(initialState.training)
    const phase = ref<PlayerPhase>('alive')
    const boosts = ref<Partial<Record<BoostType, ActiveBoost>>>({})
    const potionBlock = ref(0)

    const isDead = computed(() => phase.value !== 'alive')

    const perkEffects = computed(() =>
      combinePerkEffects(Object.values(perks.value).filter(isPerkId))
    )

    const attack = computed(
      () =>
        BASE_ATTACK +
        level.value * ATTACK_PER_LEVEL +
        perkEffects.value.attack +
        training.value.attack * TRAININGS.attack.gain
    )
    const damageBonus = computed(() => boosts.value.attack?.amount ?? 0)
    const damageReduction = computed(() => boosts.value.defense?.amount ?? 0)
    const critChance = computed(() =>
      Math.min(1, BASE_CRIT_CHANCE * perkEffects.value.critChanceMultiplier)
    )
    const goldMultiplier = computed(() => boosts.value.gold?.amount ?? 1)
    const isImmortal = computed(() => Boolean(boosts.value.immortality))
    const defense = computed(
      () =>
        BASE_DEFENSE +
        level.value * DEFENSE_PER_LEVEL +
        perkEffects.value.defense +
        training.value.defense * TRAININGS.defense.gain
    )

    const isMaxLevel = computed(() => level.value >= MAX_LEVEL)
    const currentLevelXp = computed(() => XP_THRESHOLDS[level.value] ?? 0)
    const nextLevelXp = computed(() => XP_THRESHOLDS[level.value + 1] ?? null)
    const pendingPerkLevels = computed(() =>
      PERK_LEVELS.filter((perkLevel) => perkLevel <= level.value && !perks.value[perkLevel])
    )

    function addGold(amount: number) {
      gold.value += amount
    }
    function removeGold(amount: number) {
      gold.value -= amount
      gold.value = Math.max(0, gold.value)
    }

    //

    function changeHealth(amount: number) {
      health.value.current += amount
      health.value.current = Math.min(health.value.max, health.value.current)
      health.value.current = Math.max(0, health.value.current)
    }
    function changeMaxHealth(amount: number) {
      health.value.max = Math.max(1, health.value.max + amount)
      if (amount > 0) health.value.current += amount
      health.value.current = Math.min(health.value.max, health.value.current)
    }
    function rest() {
      if (isDead.value) return

      health.value.current = health.value.max
    }
    function takeDamage(rawDamage: number) {
      if (isImmortal.value) {
        tickBoosts(ATTACK_BOOSTS)
        return
      }

      const reduced = rawDamage * (1 - damageReduction.value)
      const damage = Math.round((reduced * DEFENSE_SCALE) / (DEFENSE_SCALE + defense.value))

      changeHealth(-Math.max(1, damage))
    }

    function rollAttack(): AttackRoll {
      const base = Math.ceil(Math.random() * ATTACK_ROLL_MAX) * ATTACK_ROLL_POWER + attack.value
      const isCrit = Math.random() < critChance.value

      const damage = Math.round(base * (1 + damageBonus.value))

      return { damage: isCrit ? damage * CRIT_DAMAGE_MULTIPLIER : damage, isCrit }
    }

    //

    function levelUp() {
      level.value++
      changeMaxHealth(HEALTH_PER_LEVEL)
    }
    function addXp(amount: number) {
      if (isMaxLevel.value || amount <= 0) return

      xp.value += amount

      while (nextLevelXp.value !== null && xp.value >= nextLevelXp.value) {
        levelUp()
      }

      if (isMaxLevel.value) xp.value = XP_THRESHOLDS[MAX_LEVEL]!
    }
    function choosePerk(perkLevel: number, perkId: PerkId) {
      if (!pendingPerkLevels.value.includes(perkLevel)) return
      if (!PERK_CHOICES[perkLevel]?.includes(perkId)) return

      perks.value[perkLevel] = perkId

      const { maxHealth } = PERKS[perkId].effect
      if (maxHealth) changeMaxHealth(maxHealth)
    }

    //

    function trainingCost(stat: TrainingStat): number {
      return getTrainingCost(stat, training.value[stat])
    }
    function train(stat: TrainingStat): boolean {
      const cost = trainingCost(stat)
      if (isDead.value || gold.value < cost) return false

      gold.value -= cost
      training.value[stat]++

      if (stat === 'health') changeMaxHealth(TRAININGS.health.gain)

      return true
    }

    //

    function addItem(id: ItemId, quantity = 1) {
      inventory.value[id] = (inventory.value[id] ?? 0) + quantity
    }
    function removeItem(id: ItemId, quantity = 1): boolean {
      const current = inventory.value[id] ?? 0
      if (current < quantity) return false

      inventory.value[id] = current - quantity

      return true
    }
    function buyItem(id: ItemId): boolean {
      const { price } = ITEMS[id]
      if (isDead.value || gold.value < price) return false

      gold.value -= price
      addItem(id)

      return true
    }
    function useBoostItem(id: ItemId) {
      const boost = ITEMS[id].boost
      if (!boost || isDead.value || boosts.value[boost.type]) return
      if (!removeItem(id)) return

      const bonus = LEVEL_BOOSTS.includes(boost.type) ? perkEffects.value.boostDuration : 0

      boosts.value[boost.type] = {
        item: id,
        amount: boost.amount,
        remaining: boost.duration + bonus
      }
    }
    function tickBoosts(types: BoostType[] = LEVEL_BOOSTS) {
      for (const type of types) {
        const boost = boosts.value[type]
        if (!boost) continue

        boost.remaining--
        if (boost.remaining <= 0) boosts.value[type] = undefined
      }
    }
    function breakBoost(types: BoostType[]): ItemId | null {
      const active = types.filter((type) => boosts.value[type]?.item)
      const type = active[Math.floor(Math.random() * active.length)]
      if (!type) return null

      const item = boosts.value[type]!.item
      boosts.value[type] = undefined

      return item
    }
    function shatterItem(): ItemId | null {
      const broken = breakBoost(Object.keys(boosts.value) as BoostType[])
      if (broken) return broken

      const owned = (Object.keys(inventory.value) as ItemId[]).filter(
        (id) => (inventory.value[id] ?? 0) > 0
      )
      const item = owned[Math.floor(Math.random() * owned.length)]
      if (!item || !removeItem(item)) return null

      return item
    }
    function blockPotions(turns: number) {
      potionBlock.value = Math.max(potionBlock.value, turns)
    }
    function clearDebuffs() {
      potionBlock.value = 0
    }
    function tickPotionBlock() {
      potionBlock.value = Math.max(0, potionBlock.value - 1)
    }
    function drinkPotion() {
      if (isDead.value || potionBlock.value > 0) return
      if (health.value.current >= health.value.max) return
      if (!removeItem('health-potion')) return

      changeHealth((ITEMS['health-potion'].heal ?? 0) * perkEffects.value.potionMultiplier)
    }

    //

    function reset() {
      const state = createInitialState()

      health.value = state.health
      gold.value = state.gold
      inventory.value = state.inventory
      xp.value = state.xp
      level.value = state.level
      perks.value = state.perks
      training.value = state.training
      boosts.value = {}
      potionBlock.value = 0
    }

    //

    function die() {
      if (phase.value !== 'alive') return

      phase.value = 'dead'
    }
    function respawn() {
      if (phase.value !== 'dead') return

      reset()
      phase.value = 'respawned'
    }
    function revive() {
      if (phase.value !== 'respawned') return

      phase.value = 'alive'
    }

    return {
      gold,
      addGold,
      removeGold,
      //
      health,
      changeHealth,
      changeMaxHealth,
      takeDamage,
      rest,
      //
      xp,
      level,
      perks,
      perkEffects,
      attack,
      defense,
      critChance,
      damageBonus,
      damageReduction,
      rollAttack,
      isMaxLevel,
      currentLevelXp,
      nextLevelXp,
      pendingPerkLevels,
      addXp,
      choosePerk,
      training,
      trainingCost,
      train,
      //
      inventory,
      addItem,
      removeItem,
      drinkPotion,
      buyItem,
      boosts,
      goldMultiplier,
      isImmortal,
      useBoostItem,
      tickBoosts,
      breakBoost,
      shatterItem,
      potionBlock,
      blockPotions,
      tickPotionBlock,
      clearDebuffs,
      //
      //
      phase,
      isDead,
      die,
      respawn,
      revive
    }
  },
  {
    persist: {
      storage: piniaPluginPersistedstate.localStorage(),
      omit: ['phase'],
      afterHydrate: ({ store }) => {
        store.training = { ...createInitialState().training, ...store.training }

        store.perks = Object.fromEntries(
          Object.entries(store.perks as Record<string, unknown>).filter(([, id]) => isPerkId(id))
        )

        for (const type of ['attack', 'defense'] as const) {
          if ((store.boosts[type]?.amount ?? 0) >= 1) store.boosts[type] = undefined
        }
      }
    }
  }
)
