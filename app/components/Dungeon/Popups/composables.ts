import { ITEMS } from '~/constants/items'
import { useDungeonStore } from '~/stores/dungeon'
import { POPUP_OFFSETS_PX, POPUP_STAGGER_MS } from './constants'

export type PopupKind = 'xp' | 'gold' | 'item' | 'trap' | 'nothing'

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

  function remove(id: number) {
    popups.value = popups.value.filter((popup) => popup.id !== id)
  }

  watch(
    () => dungeon.drop,
    (drop) => {
      if (!drop) return

      const contents: PopupContent[] = [
        { kind: 'xp', text: `+${drop.xp} XP` },
        { kind: 'gold', text: `+${drop.gold} gold` }
      ]

      if (drop.potions > 0) {
        contents.push({
          kind: 'item',
          text: `+${drop.potions}`,
          image: ITEMS['health-potion'].image
        })
      }

      show(contents)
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
        case 'trap':
          show([{ kind: 'trap', text: 'BOOM!' }])
          break
        case 'nothing':
          show([{ kind: 'nothing', text: 'Nothing...' }])
          break
      }
    }
  )

  return { popups, remove }
}
