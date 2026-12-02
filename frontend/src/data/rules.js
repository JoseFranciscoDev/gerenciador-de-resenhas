export const statuses = { AGENDADA: 'Agendada', REALIZADA: 'Realizada', CANCELADA: 'Cancelada' }
const hour = 3600000

export function check(condition, message) {
  if (!condition) throw new Error(message)
}

export function participation(event, members, userId, now = Date.now()) {
  const remaining = new Date(event.start).getTime() - now
  const joined = members.some(member => member.userId === userId)
  const full = event.limit !== null && members.length >= event.limit
  let reason = ''
  if (event.status !== 'AGENDADA') reason = 'Resenha ' + statuses[event.status].toLowerCase() + '.'
  else if (joined && remaining < hour) reason = 'O prazo de desistência terminou.'
  else if (!joined && remaining <= 0) reason = 'A resenha já começou.'
  else if (!joined && full) reason = 'Todas as vagas estão ocupadas.'
  return { joined, full, reason }
}

export function field(value, max, label) {
  const clean = String(value ?? '').trim()
  check(clean && clean.length <= max, label + ' deve ter entre 1 e ' + max + ' caracteres.')
  return clean
}

export function eventFields(input, places, count) {
  const name = field(input.name, 120, 'O nome')
  const description = field(input.description, 500, 'A descrição')
  const start = new Date(input.start)
  check(Number.isFinite(start.getTime()), 'Informe a data e o horário de início.')
  check(places.some(p => p.id === input.placeId), 'Selecione um local cadastrado.')
  const limit = input.limit === '' || input.limit == null ? null : Number(input.limit)
  check(limit === null || (Number.isSafeInteger(limit) && limit > 0), 'O limite deve ser um número inteiro positivo.')
  check(limit === null || limit >= count, 'O limite precisa comportar as presenças já confirmadas.')
  return { name, description, start: start.toISOString(), placeId: input.placeId, limit }
}

export function applyEventAction(db, userId, id, action, input, now = Date.now()) {
  const event = db.events.find(e => e.id === id)
  check(event, 'Resenha não encontrada.')
  const members = db.attendance.filter(p => p.eventId === id)
  if (action === 'join' || action === 'leave') {
    const { joined, reason } = participation(event, members, userId, now)
    check(!reason, reason)
    if (action === 'join') {
      check(!joined, 'Sua presença já está confirmada.')
      db.attendance.push({ eventId: id, userId })
    } else {
      check(joined, 'Você ainda não confirmou presença.')
      db.attendance = db.attendance.filter(p => p.eventId !== id || p.userId !== userId)
    }
    return
  }
  check(event.ownerId === userId, 'Somente quem organizou a resenha pode gerenciá-la.')
  if (action === 'delete') {
    check(!members.length, 'Há presenças vinculadas. Você pode cancelar a resenha para manter o histórico.')
    db.events = db.events.filter(e => e.id !== id)
    return
  }
  check(event.status === 'AGENDADA', 'A resenha precisa estar agendada para esta alteração.')
  if (action === 'edit') Object.assign(event, eventFields(input, db.places, members.length))
  else if (action === 'cancel') event.status = 'CANCELADA'
  else if (action === 'finish') {
    check(now >= new Date(event.start).getTime(), 'A realização pode ser registrada a partir do início.')
    event.status = 'REALIZADA'
  } else throw new Error('Ação desconhecida.')
}
