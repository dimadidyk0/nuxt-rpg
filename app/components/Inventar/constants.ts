import type { BoostType } from '~/constants/items'

export const HOTKEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9']

export const HOTKEY_PRESS_MS = 120

export const BOOST_UNITS: Record<BoostType, string> = {
  attack: 'levels',
  defense: 'levels',
  gold: 'levels',
  immortality: 'attacks'
}

export const BOOST_ENDING_THRESHOLD = 1

export const BOOST_EXPIRE_MS = 900

export const ITEM_BROKEN_MS = 1400
