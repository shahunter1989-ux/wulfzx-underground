import { cardImage } from './cardImage'
import React from 'react'
import { SiteFrame } from './foundation/SpecialtyPages'
import { gameCards } from './content'
import './arcade.css'

function GamePlayer({ game }) {
  const host = React.useRef(null)
  const frame = React.useRef(null)
  const [loadState, setLoadState] = React.useState('loading')
  const [size, setSize] = React.useState({ width: 0, height: 0 })

  React.useEffect(() => {
    const timeout = window.setTimeout(() => setLoadState((state) => state === 'loading' ? 'slow' : state), 12000)
    return () => window.clearTimeout(timeout)
  }, [])

  React.useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height })
    })
    observer.observe(host.current)
    return () => observer.disconnect()
  }, [])

  const { width, height } = game.viewport
  const scale = Math.min(size.width / width, size.height / height)
  const style = { width, height, left: (size.width - width * scale) / 2, top: (size.height - height * scale) / 2, transform: `scale(${scale})` }

  function handleLoad() {
    try {
      if (!frame.current?.contentDocument || frame.current.contentDocument.URL !== 'about:blank') setLoadState('loaded')
    } catch {
      setLoadState('loaded')
    }
  }

  return <div className="arcade-game-screen" ref={host}>
    <iframe ref={frame} style={style} src={game.href} title={`${game.title} game`}
      allow="autoplay; fullscreen; gamepad" allowFullScreen onLoad={handleLoad} onError={() => setLoadState('slow')} />
    {loadState !== 'loaded' && <div className="arcade-loading" role="status">
      <strong>{loadState === 'loading' ? `Loading ${game.title}…` : 'Game taking a while?'}</strong>
      <a href={game.href} target="_blank" rel="noreferrer">Play in a new tab ↗</a>
      {loadState === 'slow' && <button type="button" onClick={() => setLoadState('loaded')}>Show game player</button>}
    </div>}
  </div>
}

export default function ArcadePage() {
  const [selected, setSelected] = React.useState(null)
  const [session, setSession] = React.useState(0)
  const player = React.useRef(null)
  const activeCard = React.useRef(null)
  const game = selected === null ? null : gameCards[selected]

  React.useEffect(() => {
    const previous = document.title
    document.title = 'WZXU Arcade | Wulfzx.Underground'
    return () => { document.title = previous }
  }, [])

  React.useEffect(() => {
    if (game) player.current?.focus()
  }, [game, session])

  function launch(index, button) {
    activeCard.current = button
    setSelected(index)
    setSession((value) => value + 1)
  }

  function closePlayer() {
    setSelected(null)
    window.requestAnimationFrame(() => activeCard.current?.focus())
  }

  return <SiteFrame>
    <main className="arcade-room wf-container">
      <header className="arcade-title">
        <h1>WZXU Arcade</h1>
        <p>Pick a game and play.</p>
      </header>
      {game && <section className="arcade-player" aria-label={`${game.title} player`}>
        <div className="arcade-player-toolbar">
          <h2 tabIndex={-1} ref={player}>{game.title}</h2>
          <div className="arcade-player-actions">
            <button type="button" onClick={() => setSession((value) => value + 1)}>Restart</button>
            <a href={game.href} target="_blank" rel="noreferrer">Open in new tab ↗</a>
            <button type="button" onClick={closePlayer}>Back to games</button>
          </div>
        </div>
        <GamePlayer key={session} game={game} />
      </section>}
      {!game && (
        <a className="arcade-card duck-feature" href="/games/duck-duck-bros/">
          <img className="duck-poster" {...cardImage('/assets/ddb/01-Fire.png', '400px')} loading="lazy" alt="" />
          <div className="arcade-card-info">
            <img className="duck-logo" {...cardImage('/assets/ddb/logo.png', '320px')} alt="Duck Duck Bros." />
            <strong>The Swamp Princess</strong>
            <span>Rescue five ducklings and beat the boss to open the next world. Light all ten beacons to find the hidden swamp.</span>
            <span className="arcade-play">Play Duck Duck Bros. →</span>
            <span>Keyboard · Touch · Xbox controller</span>
            <div className="duck-scenes">
              <img {...cardImage('/assets/ddb/level0.png', '320px')} alt="Opening stage gameplay" />
              <img {...cardImage('/assets/ddb/level76.png', '320px')} alt="Festival world gameplay" />
            </div>
          </div>
        </a>
      )}
      <ul className="arcade-grid" aria-label="Games">
        {gameCards.map((item, index) => {
          const separate = item.launchMode === 'window'
          const card = <>
            <img className={item.containArtwork ? 'arcade-art-contained' : undefined} loading="lazy" {...cardImage(item.image)} alt="" />
            <span className="arcade-card-info">
              <strong>{item.title}</strong>
              <span>{item.description}</span>
              <span className="arcade-play">{separate ? 'Play in new tab ↗' : 'Play game →'}</span>
            </span>
          </>
          return <li key={item.title}>
            {separate
              ? <a className="arcade-card" href={item.href} target="_blank" rel="noreferrer">{card}</a>
              : <button className="arcade-card" type="button"
                onClick={(event) => launch(index, event.currentTarget)}>{card}</button>}
          </li>
        })}
      </ul>
    </main>
  </SiteFrame>
}
