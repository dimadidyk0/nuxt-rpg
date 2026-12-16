import { INVENTORY_SLOTS, ITEMS, type Item, type ItemId } from '~/constants/items'
import { useDungeonStore } from '~/stores/dungeon'
import { usePlayerStore } from '~/stores/player'
import {
  BOOST_ENDING_THRESHOLD,
  BOOST_EXPIRE_MS,
  BOOST_UNITS,
  HOTKEY_PRESS_MS,
  HOTKEYS,
  ITEM_BROKEN_MS
} from './constants'

export interface InventorySlot {
  index: number
  hotkey: string | null
  item: Item | null
  quantity: number
  boost: SlotBoost | null
  isExpiring: boolean
  isBroken: boolean
  blockedTurns: number
}

export interface SlotBoost {
  remaining: number
  isEnding: boolean
}

export function useInventory() {
  const player = usePlayerStore()
  const dungeon = useDungeonStore()

  const activeItems = computed(() =>
    Object.values(player.boosts).flatMap((boost) => (boost?.item ? [boost.item] : []))
  )

  const expiring = ref<ItemId[]>([])
  const broken = ref<ItemId[]>([])

  function mark(list: Ref<ItemId[]>, ids: ItemId[], duration: number) {
    list.value.push(...ids)
    setTimeout(() => {
      list.value = list.value.filter((id) => !ids.includes(id))
    }, duration)
  }

  watch(activeItems, (current, previous) => {
    const ended = previous.filter((id) => !current.includes(id))
    if (!ended.length || player.isDead) return

    mark(expiring, ended, BOOST_EXPIRE_MS)
  })

  watch(
    () => dungeon.debuff,
    (debuff) => {
      if (debuff?.type === 'gear-broken' || debuff?.type === 'item-shattered') {
        mark(broken, [debuff.item], ITEM_BROKEN_MS)
      }
    }
  )

  function getSlotBoost(item: Item): SlotBoost | null {
    const boost = item.boost && player.boosts[item.boost.type]
    if (!boost || boost.item !== item.id) return null

    return { remaining: boost.remaining, isEnding: boost.remaining <= BOOST_ENDING_THRESHOLD }
  }

  const slots = computed<InventorySlot[]>(() => {
    const filled = (Object.keys(ITEMS) as ItemId[])
      .map((id) => ({ item: ITEMS[id], quantity: player.inventory[id] ?? 0 }))
      .filter(
        ({ item, quantity }) =>
          quantity > 0 ||
          activeItems.value.includes(item.id) ||
          expiring.value.includes(item.id) ||
          broken.value.includes(item.id)
      )

    return Array.from({ length: Math.max(INVENTORY_SLOTS, filled.length) }, (_, index) => {
      const entry = filled[index]

      return {
        index,
        hotkey: HOTKEYS[index] ?? null,
        item: entry?.item ?? null,
        quantity: entry?.quantity ?? 0,
        boost: entry ? getSlotBoost(entry.item) : null,
        isExpiring: !!entry && expiring.value.includes(entry.item.id),
        isBroken: !!entry && broken.value.includes(entry.item.id),
        blockedTurns: entry?.item.heal ? player.potionBlock : 0
      }
    })
  })

  function getItemTitle(slot: InventorySlot): string {
    if (!slot.item) return ''

    const title = `${slot.item.name}: ${slot.item.description}`
    if (slot.blockedTurns) return `${title} (cursed: ${slot.blockedTurns} turns)`
    if (!slot.boost || !slot.item.boost) return title

    return `${title} (active: ${slot.boost.remaining} ${BOOST_UNITS[slot.item.boost.type]} left)`
  }

  function useItem(item: Item) {
    if (item.id === 'health-potion') player.drinkPotion()
    if (item.boost) player.useBoostItem(item.id)
  }

  const pressedIndex = ref<number | null>(null)
  let pressTimer: ReturnType<typeof setTimeout> | undefined

  function isTyping(target: EventTarget | null): boolean {
    return (
      target instanceof HTMLElement &&
      (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
    )
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
    if (isTyping(event.target)) return

    const slot = slots.value.find(({ hotkey }) => hotkey === event.key)
    if (!slot?.item) return

    event.preventDefault()
    useItem(slot.item)

    pressedIndex.value = slot.index
    clearTimeout(pressTimer)
    pressTimer = setTimeout(() => (pressedIndex.value = null), HOTKEY_PRESS_MS)
  }

  onMounted(() => window.addEventListener('keydown', onKeydown))
  onBeforeUnmount(() => {
    window.removeEventListener('keydown', onKeydown)
    clearTimeout(pressTimer)
  })

  return { slots, pressedIndex, getItemTitle, useItem }
}
