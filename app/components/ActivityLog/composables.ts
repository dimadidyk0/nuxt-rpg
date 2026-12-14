import type { LogEntry, LogEvent } from '~/stores/activityLog'
import { useActivityLogStore } from '~/stores/activityLog'

export type LogCategory = 'damage' | 'heal' | 'gold' | 'combat' | 'system' | 'level'

export interface FormattedLogEntry {
  id: number
  time: string
  text: string
  category: LogCategory
}

function formatSigned(amount: number): string {
  return amount > 0 ? `+${amount}` : `${amount}`
}

function formatTime(time: number): string {
  return new Date(time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function formatSearch(enemy: string, result: 'gold' | 'trap' | 'nothing'): string {
  switch (result) {
    case 'gold':
      return 'You found gold on the body'
    case 'trap':
      return `The ${enemy} exploded!`
    case 'nothing':
      return 'You found nothing'
  }
}

export function formatLogEvent(event: LogEvent): string {
  switch (event.type) {
    case 'health-changed':
      return `${formatSigned(event.amount)} HP (${event.current})`
    case 'gold-changed':
      return `${formatSigned(event.amount)} gold (${event.total})`
    case 'entered-dungeon':
      return 'You entered the dungeon'
    case 'died':
      return 'You died'
    case 'respawned':
      return 'Started over'
    case 'level-up':
      return `Level up! Lv ${event.level}`
    case 'enemy-defeated':
      return `${event.enemy} defeated! +${event.xp} XP`
    case 'item-found':
      return `Found ${event.item}`
    case 'item-bought':
      return `Bought ${event.item} -${event.price} gold (${event.total})`
    case 'searched':
      return formatSearch(event.enemy, event.result)
  }
}

export function getLogCategory(event: LogEvent): LogCategory {
  switch (event.type) {
    case 'health-changed':
      return event.amount < 0 ? 'damage' : 'heal'
    case 'gold-changed':
      return 'gold'
    case 'entered-dungeon':
      return 'combat'
    case 'died':
      return 'damage'
    case 'respawned':
      return 'system'
    case 'level-up':
      return 'level'
    case 'enemy-defeated':
      return 'combat'
    case 'item-found':
      return 'heal'
    case 'item-bought':
      return 'gold'
    case 'searched':
      return event.result === 'trap' ? 'damage' : event.result === 'gold' ? 'gold' : 'system'
  }
}

export function formatLogEntry(entry: LogEntry): FormattedLogEntry {
  return {
    id: entry.id,
    time: formatTime(entry.time),
    text: formatLogEvent(entry),
    category: getLogCategory(entry)
  }
}

export function useActivityLog() {
  const log = useActivityLogStore()

  const entries = computed(() => log.entries.map(formatLogEntry))

  return { entries }
}
