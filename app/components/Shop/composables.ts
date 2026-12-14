import { ITEMS, type Item, type ItemId } from '~/constants/items'
import { usePlayerStore } from '~/stores/player'
import { SHOP_ITEMS } from './constants'

export interface ShopItem extends Item {
  owned: number
  canAfford: boolean
}

export function useShop() {
  const player = usePlayerStore()

  const purchases = ref<Partial<Record<ItemId, number>>>({})

  const items = computed<ShopItem[]>(() =>
    SHOP_ITEMS.map((id) => ({
      ...ITEMS[id],
      owned: player.inventory[id] ?? 0,
      canAfford: !player.isDead && player.gold >= ITEMS[id].price
    }))
  )

  function buy(id: ItemId) {
    if (!player.buyItem(id)) return

    purchases.value[id] = (purchases.value[id] ?? 0) + 1
  }

  return { items, purchases, buy }
}
