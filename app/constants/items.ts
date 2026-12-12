export type ItemId = 'health-potion' | 'shield'

export interface Item {
  id: ItemId
  name: string
  image: string
  heal?: number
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
    image: '/assets/images/items/shield.png'
  }
}

export const INVENTORY_SLOTS = 5
