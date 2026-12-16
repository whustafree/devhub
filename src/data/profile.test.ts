import { test } from 'node:test'
import assert from 'node:assert/strict'
import { profile } from './profile.ts'

test('profile tiene los datos públicos principales', () => {
  assert.equal(profile.name, 'Gustavo Adolfo Soto Valenzuela')
  assert.equal(profile.shortName, 'Gustavo Soto')
  assert.equal(profile.location, 'Rancagua, Chile')
  assert.equal(profile.phone, '+56 9 5116 9169')
  assert.equal(profile.email, 'rbpgustavo@gmail.com')
  assert.equal(profile.githubUrl, 'https://github.com/whustafree')
  assert.ok(profile.summary.length > 100)
  assert.ok(profile.availability.length > 0)
})

test('profile contiene todas las secciones con contenido', () => {
  assert.equal(profile.education.length, 4)
  assert.equal(profile.experienceGroups.length, 3)
  assert.equal(profile.skills.length, 3)
  assert.ok(profile.achievements.length >= 4)
  for (const g of profile.experienceGroups) {
    assert.ok(g.title.length > 0)
    for (const item of g.items) {
      assert.ok(item.role.length > 0)
      assert.ok(item.organization.length > 0)
      assert.ok(item.period.length > 0)
      assert.ok(Array.isArray(item.bullets))
    }
  }
  for (const e of profile.education) {
    assert.ok(e.title.length > 0)
    assert.ok(e.institution.length > 0)
  }
})

test('profile no contiene datos sensibles', () => {
  const raw = JSON.stringify(profile)
  assert.ok(!raw.includes('16.885.244-4'))
  assert.ok(!raw.includes('Álamos de la Cruz'))
  assert.ok(!raw.includes('06 de Noviembre'))
  assert.ok(!/cedula|birthDate|maritalStatus|address/i.test(raw))
})

test('profile enlaza los estudios y certificaciones reales', () => {
  const edu = profile.education.map(e => `${e.title} ${e.institution} ${e.detail ?? ''}`).join(' | ')
  assert.ok(edu.includes('Iplacex'))
  assert.ok(edu.includes('7QT6FSC3UFOK'))
  assert.ok(edu.includes('Jorge Alessandri Rodríguez'))
  assert.ok(edu.includes('Santa María'))
})
