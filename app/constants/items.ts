export type ItemId = 'health-potion' | 'shield'

export interface DefenseBoost {
  amount: number
  levels: number
}

export interface Item {
  id: ItemId
  name: string
  image: string
  heal?: number
  defenseBoost?: DefenseBoost
}

export const ITEMS: Record<ItemId, Item> = {
  'health-potion': {
    id: 'health-potion',
    name: 'Health potion',
    image: '/assets/images/items/health-potion.png',
    heal: 30
  },
  shield: {
    id: 'shield',
    name: 'Shield',
    image: '/assets/images/items/shield.png',
    defenseBoost: {
      amount: 2,
      levels: 5
    }
  }
}

export const INVENTORY_SLOTS = 5
