import React from "react";
import published from "../../foundation/published.json";
import { cardImage } from "../cardImage";
import "./gallery.css";

const art = "Game art";
const play = "Gameplay";
const web = "Web design";
const collection = [
  { id: "project-3", type: art, title: "Starfighter", caption: "Two fighters bank through an asteroid field above a blue planet." },
  { id: "festival", type: play, title: "Duck Duck Bros. · Festival", caption: "Lanterns light the path through a lakeside carnival at sunset.", image: "/assets/ddb/level76.png", href: "/games/duck-duck-bros/" },
  { id: "project-18", type: web, title: "Nocturne Reads", caption: "A candlelit reading room sets the tone for a romance book club." },
  { id: "project-wasteland-dead-run", type: play, title: "Wasteland Dead Run", caption: "A driver’s view of an abandoned town framed by autumn trees." },
  { id: "project-17", type: web, title: "Luna Daily Vlogs", caption: "A pale lavender homepage pairs a creator portrait with a bold introduction." },
  { id: "project-amy-nuka-nightmare", type: art, title: "Amy the Nuka-Nightmare", caption: "A green monochrome portrait gives this creator hub a vintage terminal look." },
  { id: "project-16", type: web, title: "Atomic Digital Card", caption: "A retro digital calling card with a cream background and bright red lettering." },
  { id: "project-6", type: art, title: "Duck Duck Nuke", caption: "A rocket crosses a dusty sky on the arcade game’s opening screen." },
  { id: "opening", type: play, title: "Duck Duck Bros. · Opening stage", caption: "A pixel art adventure begins among blue skies and rolling green hills.", image: "/assets/ddb/level0.png", href: "/games/duck-duck-bros/" },
].map(entry => ({
  ...published.projects.find(project => project.id === entry.id && project.enabled),
  ...entry,
})).filter(entry => entry.image && entry.href);

export function GallerySurface() {
  const [filter, setFilter] = React.useState("All");
  const [index, setIndex] = React.useState(0);
  const dialog = React.useRef(null);
  const visible = collection.filter(item => filter === "All" || item.type === filter);
  const current = visible[index];
  const step = delta => setIndex(i => (i + delta + visible.length) % visible.length);
  const topic = current.type === web ? "website" : current.type === play ? "game" : "art";

  return <section className="wf-gallery">
    <header className="wf-page-title">
      <h1>Gallery</h1>
      <p>Game art, gameplay screenshots, and web design by Wulfzx.Underground.</p>
    </header>
    <div className="wf-gallery-bar">
      <div className="wf-filters" role="group" aria-label="Gallery categories">
        {["All", art, play, web].map(type => (
          <button type="button" key={type} aria-pressed={type === filter}
            onClick={() => { setIndex(0); setFilter(type); }}>{type}</button>
        ))}
      </div>
      <a href="/main/what-i-do/">View all projects ↗</a>
    </div>
    <div className="wf-project-grid">
      {visible.map((item, i) => (
        <button key={item.id} className="wf-print" type="button" aria-haspopup="dialog"
          onClick={() => { setIndex(i); dialog.current.showModal(); }}>
          <span className="wf-print-image">
            <img {...cardImage(item.image)} loading={i === 0 ? "eager" : "lazy"} alt="" />
            <svg viewBox="0 0 24 24" width="32" height="32" aria-hidden="true">
              <path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
          </span>
          <small>{item.type}</small>
          <strong>{item.title}</strong>
        </button>
      ))}
    </div>
    <dialog className="wf-viewer" ref={dialog} aria-labelledby="art-title"
      onClick={event => { if (event.target === dialog.current) dialog.current.close(); }}
      onKeyDown={event => {
        if (event.key === "ArrowLeft") step(-1);
        if (event.key === "ArrowRight") step(1);
      }}>
      <div>
        <div className="wf-viewer-controls">
          <button onClick={() => step(-1)} aria-label="Previous image">←</button>
          <span aria-live="polite">{index + 1} / {visible.length}</span>
          <button onClick={() => step(1)} aria-label="Next image">→</button>
          <button onClick={() => dialog.current.close()} aria-label="Close image">×</button>
        </div>
        <img key={current.id} loading="lazy" src={current.image} alt={current.caption} />
        <div className="wf-viewer-copy">
          <h2 id="art-title">{current.title}</h2>
          <p>{current.caption}</p>
          <a className="wf-button" href={current.href} target="_blank" rel="noreferrer">Open project ↗</a>
          <a href={`/main/contact/?topic=${topic}`}>Request something similar ↗</a>
        </div>
      </div>
    </dialog>
  </section>;
}
