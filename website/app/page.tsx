'use client';

import { useEffect, useRef, useState } from 'react';

const snow = Array.from({ length: 42 }, (_, i) => ({
  left: ((i * 7919) % 1000) / 10 + '%',
  top: ((i * 233) % 710) / 10 + '%',
  opacity: 0.2 + (i % 7) / 10,
  animationDelay: -(i % 11) + 's',
  animationDuration: 4 + (i % 7) + 's',
}));

export default function CardPage() {
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const player = useRef<HTMLAudioElement>(null);
  const replay = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const hasInteracted = useRef(false);

  useEffect(() => {
    if (hasInteracted.current) (open ? replay : opener).current?.focus();
  }, [open]);

  function toggleCard() {
    hasInteracted.current = true;
    setOpen(!open);
    if (open && player.current) {
      player.current.pause();
      player.current.currentTime = 0;
    }
  }

  async function toggleAudio() {
    const audio = player.current;
    if (!audio) return;
    if (!audio.paused) {
      audio.pause();
      return;
    }
    try { await audio.play(); } catch { setPlaying(false); }
  }

  return (
    <main className={open ? 'scene open' : 'scene'}>
      <header className="top"><a className="brand" href="./"><span aria-hidden="true">✦</span> Moonlight Christmas Express</a></header>
      <div className="snow" aria-hidden="true">{snow.map((style, i) => <i key={i} style={style} />)}</div>
      <div className="stage">
        <div className="card">
          <div className="inside" aria-hidden={!open}>
            {open && <>
              {/* The transparent artwork moves independently of the village. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="sleigh" src="./art/santa-and-rudolph.png" alt="" />
              <div className="greeting" role="status">
                <span className="small-star" aria-hidden="true">✦</span>
                <p>Merry Christmas!</p>
                <p>Happy New Year!</p>
              </div>
            </>}
          </div>
          <div className="cover" aria-hidden={open}>
            <span className="corner top-left" aria-hidden="true">✧</span><span className="corner top-right" aria-hidden="true">✧</span>
            <span className="corner bottom-left" aria-hidden="true">✧</span><span className="corner bottom-right" aria-hidden="true">✧</span>
            <div className="letter">
              <div className="ornament" aria-hidden="true">✦</div>
              <h1>Merry<br />Christmas</h1>
              <p>and Happy New Year</p>
              <div className="rule" aria-hidden="true"><span>✧</span></div>
            </div>
          </div>
        </div>
        <div className="controls">
          {open ? <>
            <button ref={replay} type="button" className="secondary" onClick={toggleCard}>Close card</button>
            <button type="button" className="primary" onClick={toggleAudio} aria-pressed={playing}>{playing ? 'Pause Santa' : 'Hear Santa'}</button>
          </> : <button type="button" ref={opener} className="primary" onClick={toggleCard}><span aria-hidden="true">✦</span> Open card</button>}
        </div>
      {open && (
        <a className="carol-link" href="https://www.youtube.com/watch?v=yCptBphqkwU" target="_blank" rel="noopener noreferrer">
          Listen to Jingle Bells <span>(YouTube)</span>
        </a>
      )}
      </div>
      <audio ref={player} src="./art/voice.wav" preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
    </main>
  );
}
