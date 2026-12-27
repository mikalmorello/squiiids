// Works out what a media link points to, without any network calls.
//
// Returns one of:
//   { platform, ids: [{ kind, id }] }      the ID is in the link itself
//   { platform, lookup: { kind, ... } }    the platform has to be asked (see lookUp.js)
//   { error, platform? }                   an error code (messages are in messages.js)

const YOUTUBE_HOSTS = ['youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtube-nocookie.com']
const VIDEO_ID = /^[\w-]{11}$/
const CHANNEL_ID = /^UC[\w-]{22}$/
const DIGITS = /^\d+$/

// First path segments on vimeo.com that are pages, not people.
const VIMEO_PAGES = new Set([
  'about', 'api', 'blog', 'categories', 'create', 'enterprise', 'explore', 'features', 'help',
  'join', 'log_in', 'login', 'manage', 'ott', 'pricing', 'privacy', 'search', 'settings',
  'solutions', 'stock', 'terms', 'upgrade', 'upload', 'watch',
])

const SOUNDCLOUD_PAGES = new Set([
  'charts', 'discover', 'feed', 'jobs', 'login', 'logout', 'messages', 'pages', 'search',
  'settings', 'signin', 'stream', 'tags', 'upload', 'you',
])

const none = (platform) => ({ platform, error: 'no-id' })

function readYouTube(url, host, path) {
  const platform = 'YouTube'
  const [first = '', second = ''] = path
  const list = url.searchParams.get('list')
  let video = ''

  if (host === 'youtu.be') video = first
  else if (first === 'watch') video = url.searchParams.get('v') || second
  else if (['shorts', 'live', 'embed', 'v'].includes(first)) video = second

  const ids = []
  if (VIDEO_ID.test(video) && video !== 'videoseries') ids.push({ kind: 'video', id: video })
  if (list && /^[\w-]+$/.test(list)) ids.push({ kind: 'playlist', id: list })
  if (first === 'channel' && CHANNEL_ID.test(second)) ids.push({ kind: 'channel', id: second })
  if (ids.length) return { platform, ids }

  if (first.startsWith('@') || (['c', 'user'].includes(first) && second)) {
    return { platform, error: 'youtube-name' }
  }
  return none(platform)
}

function readVimeo(host, path) {
  const platform = 'Vimeo'
  const [first = '', second = ''] = path
  const found = (kind, id) => ({ platform, ids: [{ kind, id }] })

  if (host === 'player.vimeo.com') {
    return first === 'video' && DIGITS.test(second) ? found('video', second) : none(platform)
  }
  if (DIGITS.test(first)) return found('video', first)
  if (first === 'showcase' || first === 'album') {
    const video = path.indexOf('video')
    if (video > 0 && DIGITS.test(path[video + 1])) return found('video', path[video + 1])
    return DIGITS.test(second) ? found('showcase', second) : none(platform)
  }
  if (first === 'event') return DIGITS.test(second) ? found('event', second) : none(platform)
  if (['channels', 'groups', 'ondemand'].includes(first)) {
    const last = path.at(-1)
    if (path.length > 2 && DIGITS.test(last)) return found('video', last)
    if (first === 'channels' && second) {
      return DIGITS.test(second)
        ? found('channel', second)
        : { platform, lookup: { kind: 'channel', name: second } }
    }
    return none(platform)
  }
  const user = first.match(/^user(\d+)$/)
  if (user) return found('user', user[1])
  if (first && !VIMEO_PAGES.has(first)) return { platform, lookup: { kind: 'user', name: first } }
  return none(platform)
}

function readSoundCloud(url, host, path) {
  const platform = 'SoundCloud'
  if (host === 'w.soundcloud.com') {
    const inner = url.searchParams.get('url')
    return inner && !inner.includes('w.soundcloud.com') ? readLink(inner) : none(platform)
  }
  if (host === 'api.soundcloud.com') {
    const kinds = { users: 'user', tracks: 'track', playlists: 'playlist' }
    const id = path[1]?.split(':').at(-1)
    return Object.hasOwn(kinds, path[0]) && DIGITS.test(id)
      ? { platform, ids: [{ kind: kinds[path[0]], id }] }
      : none(platform)
  }
  if (!path.length) return none(platform)
  if (host === 'soundcloud.com' && SOUNDCLOUD_PAGES.has(path[0])) return none(platform)
  const origin = host === 'on.soundcloud.com' ? 'https://on.soundcloud.com' : 'https://soundcloud.com'
  return { platform, lookup: { kind: 'any', url: `${origin}/${path.join('/')}` } }
}

export function readLink(text) {
  const link = text.trim()
  if (!link) return { error: 'empty' }

  let url
  try {
    url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(link) ? link : `https://${link}`)
  } catch {
    return { error: 'not-a-link' }
  }
  if (!/^https?:$/.test(url.protocol) || !url.hostname.includes('.')) return { error: 'not-a-link' }

  const host = url.hostname.replace(/^www\./, '')
  const path = url.pathname.split('/').filter(Boolean)

  if (host === 'youtu.be' || YOUTUBE_HOSTS.includes(host)) return readYouTube(url, host, path)
  if (host === 'vimeo.com' || host === 'player.vimeo.com') return readVimeo(host, path)
  if (/^((m|on|w|api)\.)?soundcloud\.com$/.test(host)) {
    return readSoundCloud(url, host === 'm.soundcloud.com' ? 'soundcloud.com' : host, path)
  }
  return { error: 'other-site' }
}
