import { INVENTORY_SLOTS, ITEMS, type Item, type ItemId } from '~/constants/items'
import { usePlayerStore } from '~/stores/player'

export interface InventorySlot {
  index: number
  item: Item | null
  quantity: number
}

export function useInventory() {
  const player = usePlayerStore()

  const slots = computed<InventorySlot[]>(() => {
    const filled = (Object.entries(player.inventory) as [ItemId, number][])
      .filter(([, quantity]) => quantity > 0)
      .map(([id, quantity]) => ({ item: ITEMS[id], quantity }))

    return Array.from({ length: Math.max(INVENTORY_SLOTS, filled.length) }, (_, index) => ({
      index,
      item: filled[index]?.item ?? null,
      quantity: filled[index]?.quantity ?? 0
    }))
  })

  function getItemTitle(item: Item): string {
    if (item.heal) return `${item.name}: +${item.heal} HP`
    if (item.defenseBoost) {
      return `${item.name}: +${item.defenseBoost.amount} DEF for ${item.defenseBoost.levels} levels`
    }

    return item.name
  }

  function useItem(item: Item) {
    if (item.id === 'health-potion') player.drinkPotion()
    if (item.id === 'shield') player.useShield()
  }

  return { slots, getItemTitle, useItem }
}
