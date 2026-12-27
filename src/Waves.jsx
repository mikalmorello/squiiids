import { useState } from 'react'

const circles = Array.from({ length: 60 }, (_, index) => <div className="circle" key={index} />)

export default function Waves() {
  const [paused, setPaused] = useState(false)
  return (
    <footer className="footer">
      <button className="animation-button" type="button" onClick={() => setPaused(!paused)}>
        {paused ? 'Play' : 'Pause'}
        <span className="visually-hidden"> wave animation</span>
      </button>
      <div className={paused ? 'ocean ocean--paused' : 'ocean'} aria-hidden="true">
        <div className="wave wave--back">{circles}</div>
        <div className="wave wave--middle">{circles}</div>
      </div>
    </footer>
  )
}
