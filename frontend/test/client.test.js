import test from 'node:test'
import assert from 'node:assert/strict'
import { client } from '../src/data/client.js'
import { demoAccounts } from '../src/data/seed.js'

function storage() {
  const values = new Map()
  return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) }
}

test('sessão, permissões, mural compartilhado e disputa pela última vaga', async () => {
  Object.defineProperty(globalThis, 'localStorage', { value: storage(), configurable: true })
  Object.defineProperty(globalThis, 'sessionStorage', { value: storage(), configurable: true })
  if (!navigator.locks) {
    // O teste também roda em versões do Node que ainda não expõem Web Locks.
    let tail = Promise.resolve()
    Object.defineProperty(navigator, 'locks', { value: { request: (_key, fn) => {
      const result = tail.then(fn)
      tail = result.catch(() => {})
      return result
    } } })
  }
  await client.initialize()
  assert.equal((await client.snapshot()).user.role, 'USER')
  await client.logout()
  await client.initialize()
  assert.equal(await client.snapshot(), null)
  await assert.rejects(client.createPlace({}), /Entre na sua conta/)
  await assert.rejects(client.login(demoAccounts.user, 'incorreta'), /incorretos/)
  await client.register({ name: 'Teste', email: '  TESTE@example.com ', password: 'teste123' })
  const first = await client.snapshot()
  assert.equal(first.user.role, 'USER')
  assert.equal(first.user.email, 'teste@example.com')
  assert(!('hash' in first.people[0]))
  await assert.rejects(client.register({ name: 'Outro', email: 'teste@example.com', password: 'teste123' }), /já possui/)
  await assert.rejects(client.createPlace({ name: 'Novo', address: 'Rua A' }), /administradores/)
  const input = { name: 'Mesmo nome', description: 'Encontro', start: new Date(Date.now() + 86400000).toISOString(), limit: 1, placeId: first.places[0].id }
  const id = await client.createEvent(input)
  assert.notEqual(await client.createEvent(input), id)
  assert.equal((await client.snapshot()).attendance.filter(p => p.eventId === id).length, 0)
  await client.login(demoAccounts.admin, demoAccounts.password)
  await client.createPlace({ name: 'Novo', address: 'Rua A' })
  const admin = await client.snapshot()
  assert(admin.events.some(e => e.id === id))
  assert(admin.places.some(p => p.name === 'Novo'))
  await assert.rejects(client.eventAction(id, 'edit', input), /organizou/)
  await client.eventAction(id, 'join')
  await client.login('teste@example.com', 'teste123')
  await assert.rejects(client.eventAction(id, 'join'), /vagas/)
  await client.eventAction(id, 'edit', { ...input, limit: 2 })
  const results = await Promise.allSettled([client.eventAction(id, 'join'), client.eventAction(id, 'join')])
  assert.equal(results.filter(r => r.status === 'fulfilled').length, 1)
  assert.equal((await client.snapshot()).attendance.filter(p => p.eventId === id).length, 2)
})
