import assert from 'node:assert/strict'
import { afterEach, mock, test } from 'node:test'
import { lookUp } from '../src/lookUp.js'
import { readLink } from '../src/readLink.js'

const answer = (body, status = 200) =>
  mock.method(globalThis, 'fetch', async () => new Response(JSON.stringify(body), { status }))
const fail = () =>
  mock.method(globalThis, 'fetch', async () => {
    throw new TypeError('Failed to fetch')
  })
const find = (link) => lookUp(readLink(link))

afterEach(() => mock.restoreAll())

test('finds a Vimeo user', async () => {
  const { mock: calls } = answer({ id: 679675 })
  assert.deepEqual((await find('https://vimeo.com/harvard')).ids, [{ kind: 'user', id: '679675' }])
  assert.equal(calls.calls[0].arguments[0], 'https://vimeo.com/api/v2/harvard/info.json')
})

test('finds SoundCloud users, tracks and playlists', async () => {
  for (const [address, kind, id] of [
    ['https%3A%2F%2Fapi.soundcloud.com%2Fusers%2F18258349&show_artwork=true', 'user', '18258349'],
    ['https%3A%2F%2Fapi.soundcloud.com%2Ftracks%2Fsoundcloud%3Atracks%3A293', 'track', '293'],
    ['https%3A%2F%2Fapi.soundcloud.com%2Fplaylists%2F55', 'playlist', '55'],
  ]) {
    answer({ html: `<iframe src="https://w.soundcloud.com/player/?url=${address}"></iframe>` })
    assert.deepEqual((await find('https://soundcloud.com/someone')).ids, [{ kind, id }])
    mock.restoreAll()
  }
})

test('says when the platform has no such page', async () => {
  answer({}, 404)
  assert.equal((await find('https://vimeo.com/nobody')).error, 'not-found')
})

test('uses labeled saved answers for the examples only when the service is down', async () => {
  fail()
  const example = await find('https://vimeo.com/harvard')
  assert.equal(example.ids[0].id, '679675')
  assert.equal(example.sample, true)
  assert.equal((await find('https://vimeo.com/someone')).error, 'unreachable')
})
