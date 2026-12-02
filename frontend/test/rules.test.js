import assert from 'node:assert/strict'
import test from 'node:test'
import { applyEventAction, eventFields, participation } from '../src/data/rules.js'

const start = Date.parse('2030-06-10T20:00:00-03:00')
function fixture(limit = 1) {
  const event = { id: 'e', name: 'Vôlei', description: 'Jogo da turma', start: new Date(start).toISOString(), ownerId: 'ana', placeId: 'quadra', status: 'AGENDADA', limit }
  return { events: [event], places: [{ id: 'quadra' }], attendance: [] }
}

test('uma vaga por conta e capacidade revisada após cada alteração', () => {
  const db = fixture()
  const act = (who, action) => applyEventAction(db, who, 'e', action, {}, start - 3600000)
  act('ana', 'join')
  assert.throws(() => act('ana', 'join'), /já está confirmada/)
  assert.throws(() => act('bia', 'join'), /vagas/)
  assert.throws(() => act('bia', 'leave'))
  act('ana', 'leave')
  act('bia', 'join')
  assert.deepEqual(db.attendance, [{ eventId: 'e', userId: 'bia' }])
})

test('às 19h a desistência para as 20h ainda é aceita; um milissegundo depois é recusada', () => {
  const db = fixture()
  const members = [{ eventId: 'e', userId: 'ana' }]
  assert.equal(participation(db.events[0], members, 'ana', start - 3600000).reason, '')
  assert.match(participation(db.events[0], members, 'ana', start - 3599999).reason, /prazo/)
})

test('início exclui novas inscrições e habilita realização manual pelo organizador', () => {
  const db = fixture(null)
  const act = (who, action, now) => applyEventAction(db, who, 'e', action, {}, now)
  act('bia', 'join', start - 1)
  act('carol', 'join', start - 1)
  assert.throws(() => act('caio', 'join', start), /começou/)
  assert.equal(db.events[0].status, 'AGENDADA')
  assert.throws(() => act('bia', 'finish', start), /organizou/)
  assert.throws(() => act('ana', 'finish', start - 1), /início/)
  act('ana', 'finish', start)
  assert.equal(db.events[0].status, 'REALIZADA')
  assert.throws(() => act('caio', 'join', start), /realizada/)
})

test('cancelamento mantém o histórico; exclusão exige organizador e ausência de vínculos', () => {
  const db = fixture()
  const act = (who, action) => applyEventAction(db, who, 'e', action, {}, start - 7200000)
  assert.throws(() => act('bia', 'delete'), /organizou/)
  act('bia', 'join')
  act('ana', 'cancel')
  assert.equal(db.events[0].status, 'CANCELADA')
  assert.equal(db.attendance.length, 1)
  assert.throws(() => act('caio', 'join'), /cancelada/)
  assert.throws(() => act('ana', 'delete'), /presenças vinculadas/)
  const empty = fixture()
  applyEventAction(empty, 'ana', 'e', 'delete')
  assert.equal(empty.events.length, 0)
  assert.throws(() => applyEventAction(empty, 'ana', 'e', 'edit'), /não encontrada/)
})

test('edição respeita as presenças, o local cadastrado e o limite opcional', () => {
  const db = fixture(null)
  const event = db.events[0]
  const validate = input => eventFields({ ...event, ...input }, db.places, 2)
  assert.throws(() => validate({ limit: 1 }), /comportar/)
  assert.throws(() => validate({ limit: 2.5 }), /inteiro/)
  assert.throws(() => validate({ placeId: 'inexistente' }), /local/)
  assert.throws(() => validate({ name: ' ' }), /nome/)
  assert.equal(validate({ limit: '' }).limit, null)
  assert.equal(validate({ limit: '2' }).limit, 2)
})
