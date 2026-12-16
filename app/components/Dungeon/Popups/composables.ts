import { ITEMS } from '~/constants/items'
import { useDungeonStore, type LootItem } from '~/stores/dungeon'
import { POPUP_OFFSETS_PX, POPUP_STAGGER_MS } from './constants'

export type PopupKind = 'xp' | 'gold' | 'item' | 'trap' | 'nothing' | 'crit' | 'debuff'

export interface PopupContent {
  kind: PopupKind
  text: string
  image?: string
}

export interface Popup extends PopupContent {
  id: number
  offset: number
  delay: number
}

export function useDungeonPopups() {
  const dungeon = useDungeonStore()
  const popups = ref<Popup[]>([])

  let nextId = 0

  function show(contents: PopupContent[]) {
    contents.forEach((content, index) => {
      popups.value.push({
        ...content,
        id: nextId++,
        offset: POPUP_OFFSETS_PX[index % POPUP_OFFSETS_PX.length]!,
        delay: index * POPUP_STAGGER_MS
      })
    })
  }

  function toItemPopups(items: LootItem[]): PopupContent[] {
    return items.map(({ item, quantity }) => ({
      kind: 'item',
      text: `+${quantity}`,
      image: ITEMS[item].image
    }))
  }

  function remove(id: number) {
    popups.value = popups.value.filter((popup) => popup.id !== id)
  }

  watch(
    () => dungeon.drop,
    (drop) => {
      if (!drop) return

      show([
        { kind: 'xp', text: `+${drop.xp} XP` },
        { kind: 'gold', text: `+${drop.gold} gold` },
        ...toItemPopups(drop.items)
      ])
    }
  )

  watch(
    () => dungeon.search,
    (search) => {
      if (!search) return

      switch (search.type) {
        case 'gold':
          show([{ kind: 'gold', text: `+${search.gold} gold` }])
          break
        case 'items':
          show(toItemPopups(search.items))
          break
        case 'trap':
          show([{ kind: 'trap', text: 'BOOM!' }])
          break
        case 'nothing':
          show([{ kind: 'nothing', text: 'Nothing...' }])
          break
      }
    }
  )

  watch(
    () => dungeon.hit,
    (hit) => {
      if (hit?.isCrit) show([{ kind: 'crit', text: `CRIT! -${hit.damage}` }])
    }
  )

  watch(
    () => dungeon.debuff,
    (debuff) => {
      if (!debuff) return

      switch (debuff.type) {
        case 'gear-broken':
          show([{ kind: 'debuff', text: 'Broken!', image: ITEMS[debuff.item].image }])
          break
        case 'item-shattered':
          show([{ kind: 'debuff', text: 'Shattered!', image: ITEMS[debuff.item].image }])
          break
        case 'potions-blocked':
          show([{ kind: 'debuff', text: 'Cursed!', image: ITEMS['health-potion'].image }])
          break
      }
    }
  )

  return { popups, remove }
}
