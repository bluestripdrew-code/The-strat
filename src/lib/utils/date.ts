export function isMarketHours(): boolean {
  const now = new Date()
  const et = new Date(now.toLocaleString('en-US', { timeZone: 'America/New_York' }))
  const day = et.getDay()
  const hour = et.getHours()
  const min = et.getMinutes()
  const timeMin = hour * 60 + min

  if (day === 0 || day === 6) return false
  return timeMin >= 9 * 60 + 30 && timeMin < 16 * 60
}

export function isPreMarket(): boolean {
  const now = new Date()
  const et = new Date(now.toLocaleString('en-US', { timeZone: 'America/New_York' }))
  const day = et.getDay()
  const hour = et.getHours()
  const min = et.getMinutes()
  const timeMin = hour * 60 + min

  if (day === 0 || day === 6) return false
  return timeMin >= 4 * 60 && timeMin < 9 * 60 + 30
}

export function toET(date: Date): Date {
  return new Date(date.toLocaleString('en-US', { timeZone: 'America/New_York' }))
}

export function startOfDayET(): Date {
  const et = toET(new Date())
  et.setHours(0, 0, 0, 0)
  return et
}

export function subtractDays(date: Date, days: number): Date {
  const d = new Date(date)
  d.setDate(d.getDate() - days)
  return d
}

export function subtractMonths(date: Date, months: number): Date {
  const d = new Date(date)
  d.setMonth(d.getMonth() - months)
  return d
}

export function formatISO(date: Date): string {
  return date.toISOString().split('T')[0]
}
