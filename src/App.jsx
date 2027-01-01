import { useEffect, useRef, useState } from 'react'
import Waves from './Waves.jsx'
import { readLink } from './readLink.js'
import { lookUp } from './lookUp.js'
import { ERRORS } from './messages.js'
import { EXAMPLES } from './samples.js'

const asset = (name) => `${import.meta.env.BASE_URL}images/${name}`
const home = import.meta.env.BASE_URL

function useHash() {
  const [hash, setHash] = useState(window.location.hash)
  useEffect(() => {
    const update = () => {
      setHash(window.location.hash)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  return hash
}

function CopyButton({ text }) {
  const [label, setLabel] = useState('Copy')
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setLabel('Copied')
    } catch {
      setLabel('Select and copy')
    }
  }
  return (
    <button className="results__copy" type="button" onClick={copy}>
      {label}
    </button>
  )
}

function YouTubeNameHelp() {
  return (
    <>
      <h2>YouTube hides this one</h2>
      <p>This link has the channel’s name, not its ID. To get the ID:</p>
      <ol>
        <li>Open the channel and select “more” in its description.</li>
        <li>Choose “Share channel”.</li>
        <li>Choose “Copy channel ID”.</li>
      </ol>
    </>
  )
}

function Results({ result }) {
  if (result.ids) {
    return (
      <section className="results results--success">
        {result.ids.map(({ kind, id }) => (
          <div key={kind}>
            <h2>
              {result.platform} {kind} ID
            </h2>
            <div className="results__row">
              <span className="results__id">{id}</span>
              <CopyButton key={id} text={id} />
            </div>
          </div>
        ))}
        {result.sample && (
          <p>Saved sample answer. {result.platform} did not respond, so this was not looked up live.</p>
        )}
      </section>
    )
  }
  const message = ERRORS[result.error]
  return (
    <section className="results results--error">
      {result.error === 'youtube-name' ? (
        <YouTubeNameHelp />
      ) : (
        <>
          <h2>{message.title}</h2>
          <p>{message.text}</p>
        </>
      )}
    </section>
  )
}

function Homepage() {
  const [link, setLink] = useState('')
  const [result, setResult] = useState(null)
  const [busy, setBusy] = useState(false)
  const latest = useRef(0)

  async function find(text) {
    const turn = ++latest.current
    const read = readLink(text)
    if (!read.lookup) {
      setBusy(false)
      setResult(read)
      return
    }
    setBusy(true)
    setResult(null)
    const answer = await lookUp(read)
    // Ignore the answer if another link was submitted meanwhile.
    if (turn !== latest.current) return
    setBusy(false)
    setResult(answer)
  }

  return (
    <>
      <header className="header">
        <img className="header__logo" src={asset('squid.png')} alt="" />
        <h1 className="header__brand">
          Squiiids <span className="header__beta">Beta</span>
        </h1>
        <p className="header__intro">
          <span className="header__intro-top">Media Platform</span>
          <span className="header__intro-bottom">ID Finder</span>
        </p>
      </header>
      <main className="main">
        <div aria-live="polite">{result && <Results result={result} />}</div>
        <form
          className="form"
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            find(link)
          }}
        >
          <div className="form__group">
            <label className="form__label" htmlFor="link">
              Media URL
            </label>
            <input
              className="form__input"
              id="link"
              type="url"
              inputMode="url"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck="false"
              aria-describedby="link-help"
              value={link}
              onChange={(event) => setLink(event.target.value)}
            />
          </div>
          <p className="form__hint" id="link-help">
            A YouTube, Vimeo or SoundCloud link.
          </p>
          <div className="form__group form__group--button">
            <button className="form__button">{busy ? 'Looking…' : 'Find ID'}</button>
          </div>
        </form>
        <div className="examples">
          <span>Try a</span>
          {EXAMPLES.map(({ label, url }) => (
            <button
              className="examples__button"
              type="button"
              key={url}
              onClick={() => {
                setLink(url)
                find(url)
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="help">
          <a href="#help">Need help?</a>{' '}
          <button className="help__contact" type="button" data-contact-open>
            Contact
          </button>
        </p>
      </main>
    </>
  )
}

function SmallHeader() {
  return (
    <header className="header header--small">
      <a className="header__nav" href={home}>
        <img className="header__logo" src={asset('squid.png')} alt="" />
        <span className="header__brand">Squiiids</span>
        <span className="header__beta">Beta</span>
      </a>
    </header>
  )
}

function Help() {
  return (
    <>
      <SmallHeader />
      <main className="main main--page">
        <h1 className="main__title">Help</h1>
        <div className="squiggle" aria-hidden="true">
          <div className="squiggle__line" />
          <div className="squiggle__line squiggle__line--alt" />
        </div>
        <h2>What it does</h2>
        <p>
          Squiiids finds the ID behind a YouTube, Vimeo or SoundCloud link. These IDs are often hidden
          in the page or the link. With the ID, you can use the platform’s API to get more
          information.
        </p>
        <h2>How to use it</h2>
        <p>Copy a link from your browser, paste it in and select “Find ID”.</p>
        <h2>Links that work</h2>
        <ul>
          <li>YouTube: videos, Shorts, playlists, and channel links that contain the ID</li>
          <li>Vimeo: videos, showcases, channels and users</li>
          <li>SoundCloud: tracks, playlists and users</li>
        </ul>
        <p>
          YouTube links with a name, such as youtube.com/@harvard, can’t be looked up here. Squiiids
          shows you where to copy the ID on YouTube instead.
        </p>
        <h2>Where your link goes</h2>
        <p>
          Squiiids has no server. If the ID isn’t in the link, your browser asks Vimeo or SoundCloud
          for it directly.
        </p>
        <p>
          <a href={home}>Back to the ID finder</a>
        </p>
      </main>
    </>
  )
}

function Missing() {
  return (
    <>
      <SmallHeader />
      <main className="main main--page main--missing">
        <img src={asset('hook.svg')} alt="" />
        <h1 className="main__title">404 - Page Missing</h1>
        <p>
          <a href={home}>Go to the ID finder</a>
        </p>
      </main>
    </>
  )
}

export default function App({ page }) {
  const help = useHash() === '#help'
  useEffect(() => {
    if (page !== 'missing') document.title = `${help ? 'Help - Squiiids' : 'Squiiids'} - Media ID Finder`
  }, [help, page])

  let view = <Homepage />
  if (page === 'missing') view = <Missing />
  else if (help) view = <Help />
  return (
    <>
      {view}
      <contact-form popup="" site="Squiiids" form-id="xqpbjnbv"></contact-form>
      <Waves />
    </>
  )
}
