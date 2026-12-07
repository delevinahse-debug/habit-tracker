import { addDays, format, parseISO } from 'date-fns'
import { ru } from 'date-fns/locale'

/**
 * Локальная дата без времени и без UTC-смещения: 'YYYY-MM-DD'.
 * Так граница дня совпадает с календарём устройства, а не с UTC.
 */
export function todayISO(now: Date = new Date()): string {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function previousDay(iso: string): string {
  return format(addDays(parseISO(iso), -1), 'yyyy-MM-dd')
}

export function formatHeaderDate(iso: string): string {
  return format(parseISO(iso), 'd MMMM, EEEE', { locale: ru })
}
