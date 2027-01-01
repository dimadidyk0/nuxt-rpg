import {
  TRAINING_STATS,
  TRAININGS,
  type Training,
  type TrainingStat
} from '~/constants/progression'
import { usePlayerStore } from '~/stores/player'

export interface TrainingOption extends Training {
  times: number
  cost: number
  canAfford: boolean
}

export function useCampTraining() {
  const player = usePlayerStore()

  const purchases = ref<Partial<Record<TrainingStat, number>>>({})

  const options = computed<TrainingOption[]>(() =>
    TRAINING_STATS.map((stat) => {
      const cost = player.trainingCost(stat)

      return {
        ...TRAININGS[stat],
        times: player.training[stat],
        cost,
        canAfford: !player.isDead && player.gold >= cost
      }
    })
  )

  function train(stat: TrainingStat) {
    if (!player.train(stat)) return

    purchases.value[stat] = (purchases.value[stat] ?? 0) + 1
  }

  return { options, purchases, train }
}
