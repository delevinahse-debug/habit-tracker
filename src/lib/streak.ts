import { differenceInCalendarDays, parseISO } from 'date-fns'
import { previousDay } from './dates'

/**
 * Текущая серия подряд идущих отмеченных дней.
 *
 * - если сегодня ещё не отмечено, серия не рвётся до конца дня и считается до вчера;
 * - если последняя отметка раньше вчерашнего дня, серия равна 0.
 */
export function currentStreak(dates: string[], today: string): number {
  const marked = new Set(dates)
  let cursor = marked.has(today) ? today : previousDay(today)
  let streak = 0

  while (marked.has(cursor)) {
    streak += 1
    cursor = previousDay(cursor)
  }

  return streak
}

/** Самая длинная серия подряд идущих отмеченных дней за всё время. */
export function bestStreak(dates: string[]): number {
  const sorted = [...new Set(dates)].sort()
  let best = 0
  let run = 0
  let previous: string | null = null

  for (const date of sorted) {
    const isNextDay =
      previous !== null && differenceInCalendarDays(parseISO(date), parseISO(previous)) === 1
    run = isNextDay ? run + 1 : 1
    if (run > best) best = run
    previous = date
  }

  return best
}
