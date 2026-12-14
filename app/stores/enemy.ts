import { ENEMIES, type EnemyId } from '~/constants/enemies'

export const useEnemyStore = defineStore('enemy', () => {
  const type = ref<EnemyId>('skeleton')
  const level = ref(1)
  const health = ref({
    current: 0,
    max: 0
  })

  const info = computed(() => ENEMIES[type.value])
  const damage = computed(
    () => info.value.baseDamage + info.value.damagePerLevel * (level.value - 1)
  )
  const xpReward = computed(() => info.value.baseXp + info.value.xpPerLevel * (level.value - 1))
  const isDead = computed(() => health.value.max > 0 && health.value.current <= 0)

  function initMonster(nextLevel: number, nextType: EnemyId = 'skeleton') {
    type.value = nextType
    level.value = nextLevel

    const maxHealth = info.value.baseHealth + info.value.healthPerLevel * (nextLevel - 1)
    health.value = { current: maxHealth, max: maxHealth }
  }

  function changeHealth(amount: number) {
    health.value.current += amount
    health.value.current = Math.min(health.value.max, health.value.current)
    health.value.current = Math.max(0, health.value.current)
  }

  return {
    type,
    level,
    health,
    info,
    damage,
    xpReward,
    isDead,
    //
    initMonster,
    changeHealth
  }
})
