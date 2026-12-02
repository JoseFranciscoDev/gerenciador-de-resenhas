export const dateText = (date, options) => new Intl.DateTimeFormat('pt-BR', options).format(new Date(date))
export const timeText = date => dateText(date, { hour: '2-digit', minute: '2-digit' })
export const shortDate = date => dateText(date, { day: '2-digit', month: 'short' }).replaceAll('.', '')
export const monthText = date => dateText(date, { month: 'short' }).replace('.', '')
export const initials = name => name.split(/\s+/).filter((_, i, words) => i === 0 || i === words.length - 1).map(w => w[0]).join('').toUpperCase()
export const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
export function localInput(value) {
  if (!value) return ''
  const date = new Date(value)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}
