import type { LogEntry, LogEvent } from '~/stores/activityLog'
import { useActivityLogStore } from '~/stores/activityLog'

export type LogCategory = 'damage' | 'heal' | 'gold' | 'combat' | 'system'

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

export function formatLogEvent(event: LogEvent): string {
  switch (event.type) {
    case 'health-changed':
      return `${formatSigned(event.amount)} HP (${event.current})`
    case 'gold-changed':
      return `${formatSigned(event.amount)} gold (${event.total})`
    case 'entered-dungeon':
      return 'You entered the dungeon'
    case 'saved':
      return 'Game saved'
    case 'died':
      return 'You died'
    case 'respawned':
      return 'Back to the last save'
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
    case 'saved':
    case 'respawned':
      return 'system'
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
