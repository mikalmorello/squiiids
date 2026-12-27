export const ERRORS = {
  empty: { title: 'No link yet', text: 'Paste a link from YouTube, Vimeo or SoundCloud.' },
  'not-a-link': {
    title: 'That is not a link',
    text: 'Copy the whole address from your browser, starting with https://.',
  },
  'other-site': {
    title: 'Not one of our platforms',
    text: 'Squiiids reads links from YouTube, Vimeo and SoundCloud.',
  },
  'no-id': {
    title: 'No ID found',
    text: 'That page has no ID. Try a link to a video, track, playlist, channel or user.',
  },
  'not-found': {
    title: 'No ID found',
    text: 'The platform has no public page at that link. Check the spelling, or whether it is private.',
  },
  unreachable: {
    title: 'Could not look that up',
    text: 'The platform did not answer. Try again in a minute.',
  },
}
