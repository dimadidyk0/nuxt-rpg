export type ItemId = 'health-potion' | 'shield' | 'sword' | 'clover' | 'immortality-potion'

export type BoostType = 'attack' | 'defense' | 'gold' | 'immortality'

export interface ItemBoost {
  type: BoostType
  amount: number
  duration: number
}

export interface Item {
  id: ItemId
  name: string
  image: string
  description: string
  price: number
  heal?: number
  boost?: ItemBoost
}

export const LEVEL_BOOSTS: BoostType[] = ['attack', 'defense', 'gold']
export const ATTACK_BOOSTS: BoostType[] = ['immortality']

export const ITEMS: Record<ItemId, Item> = {
  'health-potion': {
    id: 'health-potion',
    name: 'Health potion',
    image: '/assets/images/items/health-potion.png',
    description: '+30 HP',
    price: 25,
    heal: 30
  },
  shield: {
    id: 'shield',
    name: 'Shield',
    image: '/assets/images/items/shield.png',
    description: '-40% damage taken for 5 dungeon levels',
    price: 50,
    boost: {
      type: 'defense',
      amount: 0.4,
      duration: 5
    }
  },
  sword: {
    id: 'sword',
    name: 'Sword',
    image: '/assets/images/items/sword.svg',
    description: '+40% damage for 5 dungeon levels',
    price: 50,
    boost: {
      type: 'attack',
      amount: 0.4,
      duration: 5
    }
  },
  clover: {
    id: 'clover',
    name: 'Four-leaf clover',
    image: '/assets/images/items/clover.svg',
    description: 'x2 gold for 5 dungeon levels',
    price: 60,
    boost: {
      type: 'gold',
      amount: 2,
      duration: 5
    }
  },
  'immortality-potion': {
    id: 'immortality-potion',
    name: 'Immortality potion',
    image: '/assets/images/items/immortality-potion.svg',
    description: 'No damage from the next 10 enemy attacks',
    price: 200,
    boost: {
      type: 'immortality',
      amount: 1,
      duration: 10
    }
  }
}

export const INVENTORY_SLOTS = 5
