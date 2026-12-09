'use client';

import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';

const backdrops = [
  'alpine-village',
  'frozen-lake',
  'northern-lights',
  'forest-cottage',
  'winter-harbor',
  'old-town-square',
  'moonlit-bridge',
  'mountain-railway',
  'winter-lighthouse',
  'snowy-orchard',
];

function randomBackdrop(previous?: string) {
  const options = backdrops.filter((backdrop) => backdrop !== previous);
  return options[Math.floor(Math.random() * options.length)];
}

const carols = [
  { file: 'jingle-bells.wav', title: 'Jingle Bells' },
  { file: 'silent-night.wav', title: 'Silent Night' },
  { file: 'deck-the-halls.wav', title: 'Deck the Halls' },
  { file: 'we-wish-you-a-merry-christmas.wav', title: 'We Wish You a Merry Christmas' },
  { file: 'o-christmas-tree.wav', title: 'O Christmas Tree' },
  { file: 'joy-to-the-world.wav', title: 'Joy to the World' },
  { file: 'the-first-noel.wav', title: 'The First Noel' },
  { file: 'o-come-all-ye-faithful.wav', title: 'O Come, All Ye Faithful' },
  { file: 'hark-the-herald-angels-sing.wav', title: 'Hark! The Herald Angels Sing' },
  { file: 'angels-we-have-heard-on-high.wav', title: 'Angels We Have Heard on High' },
];

const snow = Array.from({ length: 42 }, (_, i) => ({
  left: ((i * 7919) % 1000) / 10 + '%',
  top: ((i * 233) % 710) / 10 + '%',
  opacity: 0.2 + (i % 7) / 10,
  animationDelay: -(i % 11) + 's',
  animationDuration: 4 + (i % 7) + 's',
}));

export default function CardPage() {
  const [open, setOpen] = useState(false);
  const [backdrop, setBackdrop] = useState(backdrops[0]);
  const [playing, setPlaying] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [selectedCarol, setSelectedCarol] = useState(carols[0].file);
  const player = useRef<HTMLAudioElement>(null);
  const music = useRef<HTMLAudioElement>(null);
  const replay = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const hasInteracted = useRef(false);

  useEffect(() => {
    setBackdrop(randomBackdrop());
  }, []);

  useEffect(() => {
    if (hasInteracted.current) (open ? replay : opener).current?.focus();
  }, [open]);

  function toggleCard() {
    if (!open && hasInteracted.current) setBackdrop(randomBackdrop(backdrop));
    hasInteracted.current = true;
    setOpen(!open);
    const carol = music.current;
    if (open) {
      for (const audio of [player.current, carol]) {
        if (!audio) continue;
        audio.pause();
        audio.currentTime = 0;
      }
      return;
    }
    if (carol) {
      carol.volume = 0.26;
      void carol.play().catch(() => setMusicPlaying(false));
    }
  }

  function toggleMusic() {
    const carol = music.current;
    if (!carol) return;
    if (carol.paused) {
      void carol.play().catch(() => setMusicPlaying(false));
    } else {
      carol.pause();
    }
  }

  function chooseCarol(file: string) {
    const carol = music.current;
    if (!carol || file === selectedCarol) return;

    setSelectedCarol(file);
    carol.src = './art/' + file;
    void carol.play().catch(() => setMusicPlaying(false));
  }

  function playNextCarol() {
    if (!open) return;
    const index = carols.findIndex(({ file }) => file === selectedCarol);
    chooseCarol(carols[(index + 1) % carols.length].file);
  }

  function updateGreetingPlayback(active: boolean) {
    setPlaying(active);
    if (music.current) music.current.volume = active ? 0.09 : 0.26;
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
    <main
      className={open ? 'scene open' : 'scene'}
      style={{ '--card-backdrop': `url("/art/winter-cards/${backdrop}.webp")` } as CSSProperties}
    >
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
                <p className="new-year-greeting">Happy New Year!</p>
                <p className="personal-greeting">I miss you a lot.</p>
                <p className="personal-greeting">Hope to travel with you soon.</p>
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
            <button type="button" className="primary" onClick={toggleAudio} aria-pressed={playing}>{playing ? 'Pause greeting' : 'Hear greeting'}</button>
            <button type="button" className="secondary" onClick={toggleMusic}>{musicPlaying ? 'Pause carol' : 'Play carol'}</button>
          </> : <button type="button" ref={opener} className="primary" onClick={toggleCard}><span aria-hidden="true">✦</span> Open card</button>}
        </div>
        {open && (
          <div className="carol-options">
            <label>
              <span>Background carol</span>
              <select value={selectedCarol} onChange={(event) => chooseCarol(event.target.value)}>
                {carols.map(({ file, title }) => <option key={file} value={file}>{title}</option>)}
              </select>
            </label>
            <a className="carol-link" href="https://www.youtube.com/watch?v=yCptBphqkwU" target="_blank" rel="noopener noreferrer">
              Listen to Jingle Bells <span>(YouTube)</span>
            </a>
          </div>
        )}
      </div>
      <audio ref={player} src="./art/holiday-greeting.wav" preload="none" onPlay={() => updateGreetingPlayback(true)} onPause={() => updateGreetingPlayback(false)} onEnded={() => updateGreetingPlayback(false)} />
      <audio ref={music} src={'./art/' + carols[0].file} preload="none" onPlay={() => setMusicPlaying(true)} onPause={() => setMusicPlaying(false)} onEnded={playNextCarol} />
    </main>
  );
}
