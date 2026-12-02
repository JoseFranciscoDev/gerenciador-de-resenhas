import { compare, hash } from 'bcryptjs'
import { seed } from './seed.js'
import { applyEventAction, check, eventFields, field } from './rules.js'

const databaseKey = 'resenha.mural.v1'
const sessionKey = 'resenha.conta.v1'
const read = () => JSON.parse(localStorage.getItem(databaseKey))
const save = db => localStorage.setItem(databaseKey, JSON.stringify(db))
const session = () => sessionStorage.getItem(sessionKey)
const requireUser = db => {
  const user = db.accounts.find(item => item.id === session())
  check(user, 'Entre na sua conta para continuar.')
  return user
}

// A mesma trava protege a leitura e a gravação, inclusive entre abas desta origem.
const exclusive = task => navigator.locks.request(databaseKey, task)
const mutate = callback => exclusive(async () => {
  const db = read()
  const result = await callback(db)
  save(db)
  return result
})

const publicUser = ({ id, name, role }) => ({ id, name, role })

export const client = {
  async initialize() {
    await exclusive(() => {
      if (read()) return
      save(seed())
      // A primeira visita apresenta o mural com uma sessão de demonstração.
      sessionStorage.setItem(sessionKey, '1')
    })
  },
  async snapshot() {
    const db = read()
    if (!session()) return null
    const user = requireUser(db)
    return {
      user: { ...publicUser(user), email: user.email },
      people: db.accounts.map(publicUser),
      places: db.places, events: db.events, attendance: db.attendance,
    }
  },
  subscribe(refresh) {
    const listener = e => { if (e.key === databaseKey) refresh() }
    window.addEventListener('storage', listener)
    return () => window.removeEventListener('storage', listener)
  },
  async login(email, password) {
    const user = read().accounts.find(u => u.email === email.trim().toLowerCase())
    check(user && await compare(password, user.hash), 'E-mail ou senha incorretos.')
    sessionStorage.setItem(sessionKey, user.id)
  },
  async logout() { sessionStorage.removeItem(sessionKey) },
  async register(input) {
    const name = field(input.name, 120, 'O nome')
    const email = field(input.email, 254, 'O e-mail').toLowerCase()
    check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), 'Informe um e-mail válido.')
    check(input.password.length >= 6 && new TextEncoder().encode(input.password).length <= 72, 'Use uma senha de pelo menos 6 caracteres e até 72 bytes.')
    const passwordHash = await hash(input.password, 10)
    const id = await mutate(db => {
      check(!db.accounts.some(u => u.email === email), 'Este e-mail já possui uma conta.')
      const id = crypto.randomUUID()
      db.accounts.push({ id, name, email, hash: passwordHash, role: 'USER' })
      return id
    })
    sessionStorage.setItem(sessionKey, id)
  },
  createPlace(input) {
    return mutate(db => {
      check(requireUser(db).role === 'ADMIN', 'Somente administradores podem cadastrar locais.')
      db.places.push({ id: crypto.randomUUID(), name: field(input.name, 120, 'O nome'), address: field(input.address, 255, 'O endereço') })
    })
  },
  createEvent(input) {
    return mutate(db => {
      const ownerId = requireUser(db).id
      const event = { ...eventFields(input, db.places, 0), id: crypto.randomUUID(), ownerId, status: 'AGENDADA', picture: null }
      db.events.unshift(event)
      return event.id
    })
  },
  eventAction(id, action, input = {}) {
    return mutate(db => applyEventAction(db, requireUser(db).id, id, action, input))
  },
}
