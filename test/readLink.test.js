import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readLink } from '../src/readLink.js'

const CHANNEL = 'UC0123456789abcdefghijkl'

const direct = [
  ['https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10s', 'video dQw4w9WgXcQ'],
  ['youtu.be/dQw4w9WgXcQ?si=abc', 'video dQw4w9WgXcQ'],
  ['https://youtube.com/shorts/dQw4w9WgXcQ', 'video dQw4w9WgXcQ'],
  ['https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ', 'video dQw4w9WgXcQ'],
  ['https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=PL123', 'video dQw4w9WgXcQ, playlist PL123'],
  ['https://www.youtube.com/embed/videoseries?list=PL123', 'playlist PL123'],
  ['https://m.youtube.com/playlist?list=PL123', 'playlist PL123'],
  [`https://www.youtube.com/channel/${CHANNEL}/videos`, `channel ${CHANNEL}`],
  ['https://vimeo.com/76979871/abcdef1234', 'video 76979871'],
  ['https://player.vimeo.com/video/76979871?h=1', 'video 76979871'],
  ['https://vimeo.com/channels/staffpicks/76979871', 'video 76979871'],
  ['https://vimeo.com/groups/name/videos/76979871', 'video 76979871'],
  ['https://vimeo.com/showcase/1234567', 'showcase 1234567'],
  ['https://vimeo.com/showcase/1234567/video/76979871', 'video 76979871'],
  ['https://vimeo.com/user1234567', 'user 1234567'],
  ['https://api.soundcloud.com/tracks/293', 'track 293'],
  ['https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/users/18258349', 'user 18258349'],
]
for (const [link, expected] of direct) {
  test(`reads the ID in ${link}`, () => {
    const { ids = [] } = readLink(link)
    assert.equal(ids.map(({ kind, id }) => `${kind} ${id}`).join(', '), expected)
  })
}

test('asks the platform when the ID is not in the link', () => {
  assert.deepEqual(readLink('https://vimeo.com/harvard').lookup, { kind: 'user', name: 'harvard' })
  assert.deepEqual(readLink('https://vimeo.com/channels/staffpicks').lookup, {
    kind: 'channel',
    name: 'staffpicks',
  })
  assert.deepEqual(readLink('https://m.soundcloud.com/forss/flickermood?si=x').lookup, {
    kind: 'any',
    url: 'https://soundcloud.com/forss/flickermood',
  })
})

const errors = [
  ['', 'empty'],
  ['hello', 'not-a-link'],
  ['not a link.com', 'not-a-link'],
  ['ftp://vimeo.com/1', 'not-a-link'],
  ['https://example.com/watch?v=dQw4w9WgXcQ', 'other-site'],
  ['https://youtube.com.example.com/watch?v=dQw4w9WgXcQ', 'other-site'],
  ['https://www.youtube.com/@harvard', 'youtube-name'],
  ['https://www.youtube.com/c/harvard/', 'youtube-name'],
  ['https://www.youtube.com/user/harvard', 'youtube-name'],
  ['https://www.youtube.com/', 'no-id'],
  ['https://www.youtube.com/watch?v=short', 'no-id'],
  ['https://vimeo.com/pricing', 'no-id'],
  ['https://soundcloud.com/discover', 'no-id'],
]
for (const [link, error] of errors) {
  test(`explains the problem with "${link}"`, () => assert.equal(readLink(link).error, error))
}
