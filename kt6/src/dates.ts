export function today() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return now.getFullYear() + '-' + month + '-' + day
}

export function addDays(start: string, count: number) {
  const date = new Date(start)
  date.setUTCDate(date.getUTCDate() + count)
  return date.toISOString().slice(0, 10)
}

export function nights(start: string, end: string) {
  return (Date.parse(end) - Date.parse(start)) / 86400000
}

export function formatDate(value: string) {
  return new Date(value).toLocaleDateString('ru-RU', {
    day: 'numeric', month: 'short', timeZone: 'UTC'
  })
}

export function dateError(start: string, end: string) {
  if (!start || !end) return 'Укажите дату заезда и дату выезда'
  if (start < today()) return 'Дата заезда уже прошла'
  const days = nights(start, end)
  if (!Number.isInteger(days) || days < 1 || days > 30) return 'Выберите от 1 до 30 ночей'
  return ''
}

export function readDate(value: string | null, fallback = '') {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return fallback
  if (!Number.isFinite(Date.parse(value)) || addDays(value, 0) !== value) return fallback
  return value
}
