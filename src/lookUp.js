// Asks Vimeo or SoundCloud for an ID that is not in the link.
// Both allow this straight from a browser: free, with no key and no server.
import { SAMPLES } from './samples.js'

const TIMEOUT = 10000
const SOUNDCLOUD_KINDS = { users: 'user', tracks: 'track', playlists: 'playlist' }

async function getJson(address) {
  const response = await fetch(address, {
    credentials: 'omit',
    signal: AbortSignal.timeout(TIMEOUT),
  })
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`Status ${response.status}`)
  return response.json()
}

async function askVimeo({ kind, name }) {
  const path = kind === 'channel' ? `channel/${name}` : name
  const data = await getJson(`https://vimeo.com/api/v2/${path}/info.json`)
  const id = (Array.isArray(data) ? data[0] : data)?.id
  return id ? { kind, id: String(id) } : null
}

async function askSoundCloud({ url }) {
  const data = await getJson(
    `https://soundcloud.com/oembed?format=json&url=${encodeURIComponent(url)}`,
  )
  // The ID is inside the address of the player it returns.
  const match = data?.html?.match(/(users|tracks|playlists)(?:%2F|%3A|\/|:)+(\d+)/i)
  return match ? { kind: SOUNDCLOUD_KINDS[match[1].toLowerCase()], id: match[2] } : null
}

export async function lookUp({ platform, lookup }) {
  try {
    const found = await (platform === 'Vimeo' ? askVimeo(lookup) : askSoundCloud(lookup))
    return found ? { platform, ids: [found] } : { platform, error: 'not-found' }
  } catch {
    // The service did not answer. The example links still work, from saved answers.
    const key = platform === 'Vimeo' ? `vimeo:${lookup.kind}:${lookup.name}` : lookup.url
    return Object.hasOwn(SAMPLES, key)
      ? { platform, ids: [SAMPLES[key]], sample: true }
      : { platform, error: 'unreachable' }
  }
}
