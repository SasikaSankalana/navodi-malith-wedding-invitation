'use client';

import { useEffect, useRef, useState } from 'react';
import { T, WEDDING } from './content';
import { toLegacy } from './legacy';

/* ---------- small helpers ---------- */
const Lines = ({ text }) =>
  text.split('\n').map((l, i, a) => (
    <span key={i}>
      {l.split(/([|~])/).map((part, j) =>
        part === '|' ? <br key={j} className="sbr" /> : part === '~' ? <br key={j} className="sbr2" /> : part
      )}
      {i < a.length - 1 && <br />}
    </span>
  ));

/* Sinhala runs drawn with the legacy-encoded display fonts; real text kept for readers/search */
const SI_RUN = /([඀-෿‍]+(?:[ ]+[඀-෿‍]+)*)/;
/* The legacy-encoded text only looks right once both fonts have loaded. Until then (slow network,
   blocked font, old browser) show the real Unicode Sinhala so phones never display Latin gibberish. */
let legacyFontsP;
const legacyFontsReady = () =>
  (legacyFontsP ||= Promise.all([document.fonts.load('1em Nimsara'), document.fonts.load("1em 'Sara Seth'")])
    .then((r) => r.every((f) => f.length > 0))
    .catch(() => false));

const Leg = ({ text }) => {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let on = true;
    legacyFontsReady().then((ok) => on && setReady(ok));
    return () => { on = false; };
  }, []);
  const parts = text.split(SI_RUN);
  if (parts.length === 1 || !ready) return text;
  return (
    <>
      <span className="sr">{text}</span>
      <span aria-hidden="true">
        {parts.map((p, i) =>
          i % 2 ? (
            <span key={i} className="lg">
              {toLegacy(p).split(' ').flatMap((seg, k) => (k ? [<i key={'g' + k} className="gap" />, seg] : [seg]))}
            </span>
          ) : (
            p
          )
        )}
      </span>
    </>
  );
};

const Orn = ({ className = 'orn', style }) => <span className={className} style={style} aria-hidden="true" />;

const Icon = ({ id, ...p }) => (
  <svg {...p}>
    <use href={`#${id}`} />
  </svg>
);

function Mandala({ className }) {
  return <div className={`mnd ${className}`} aria-hidden="true" />;
}

/* scroll-reveal wrapper */
function Rv({ as: Tag = 'div', variant = '', delay, className = '', style, children, ...rest }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    ref.current && io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <Tag
      ref={ref}
      className={`rv ${variant} ${seen ? 'in' : ''} ${className}`}
      style={{ ...(delay ? { '--d': delay } : null), ...style }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

function LangToggle({ lang, setLang, ...p }) {
  return (
    <div className="lang" {...p}>
      <button className={lang === 'si' ? 'on' : ''} onClick={() => setLang('si')}>සිං</button>
      <button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>EN</button>
    </div>
  );
}

/* ---------- main component ---------- */
export default function Invitation() {
  const [lang, setLang] = useState('si');
  const [opened, setOpened] = useState(false);
  const [coverGone, setCoverGone] = useState(false);
  const [active, setActive] = useState('home');
  const [guests, setGuests] = useState(1);
  const [attend, setAttend] = useState('yes');
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [rsvpError, setRsvpError] = useState(false);
  const [left, setLeft] = useState(null);
  const [dust, setDust] = useState([]);
  const t = (k) => T[lang][k];

  async function submitRsvp(e) {
    e.preventDefault();
    if (sending) return;
    const f = new FormData(e.currentTarget);
    if (f.get('website')) { setSent(true); return; } // honeypot: bots fill this
    const url = process.env.NEXT_PUBLIC_RSVP_URL;
    if (!url) { setRsvpError(true); return; }
    setSending(true);
    setRsvpError(false);
    try {
      // text/plain + no-cors avoids a CORS preflight, which Apps Script can't answer
      await fetch(url, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ name: String(f.get('name')).trim(), attend, guests: attend === 'yes' ? guests : 0, lang }),
      });
      setSent(true);
    } catch {
      setRsvpError(true);
    } finally {
      setSending(false);
    }
  }

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    // always start at the top (iOS restores old scroll positions on reload)
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('locked', !opened);
    document.body.classList.toggle('locked', !opened);
    document.body.classList.toggle('opened', opened);
  }, [opened]);

  // gold dust: falls (15-25s, linear) while swaying (4-7s, linear), staggered delays
  useEffect(() => {
    const fall = [17, 22, 15, 24, 18, 21, 16, 23, 25];
    const delay = [0, 5, 9, 2, 11, 6, 1, 8, 10];
    const sway = [5, 6, 4, 7, 4.5, 6.5, 5.5, 4, 6];
    setDust(
      fall.map((f, i) => {
        const s = 5 + ((i * 7) % 8);
        return { left: `${6 + ((i * 11.3) % 88)}%`, width: s, height: s, animationDuration: `${f}s`, animationDelay: `${delay[i]}s`, sway: `${sway[i]}s` };
      })
    );
  }, []);

  // countdown
  useEffect(() => {
    const target = new Date(WEDDING.date);
    const tick = () => {
      const s = Math.max(0, (target - new Date()) / 1000);
      setLeft({ d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: Math.floor(s % 60) });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // nav scroll-spy
  useEffect(() => {
    const map = { count: 'home', end: 'rsvp' };
    const spy = new IntersectionObserver(
      (es) => es.forEach((x) => x.isIntersecting && setActive(map[x.target.id] || x.target.id)),
      { rootMargin: '-45% 0px -50% 0px' }
    );
    document.querySelectorAll('main section, footer').forEach((s) => spy.observe(s));
    return () => spy.disconnect();
  }, []);

  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [hasMusic, setHasMusic] = useState(true);
  const userPaused = useRef(false);

  const toggleMusic = () => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) { userPaused.current = false; a.play().catch(() => {}); }
    else { userPaused.current = true; a.pause(); }
  };

  /* Try to start the music as soon as the page loads. Browsers usually block sound until the guest
     touches the page, so if that happens we start it on the first tap, click or key press instead. */
  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    a.volume = 0.5;
    const start = () => {
      if (userPaused.current || !a.paused) return;
      a.play().catch(() => {});
    };
    const events = ['pointerdown', 'touchend', 'click', 'keydown'];
    const onGesture = () => {
      start();
      events.forEach((ev) => window.removeEventListener(ev, onGesture, true));
    };
    a.play().catch(() => events.forEach((ev) => window.addEventListener(ev, onGesture, true)));
    return () => events.forEach((ev) => window.removeEventListener(ev, onGesture, true));
  }, []);

  const open = () => {
    const a = audioRef.current;
    if (a && a.paused && !userPaused.current) a.play().catch(() => {});
    window.scrollTo(0, 0);
    setOpened(true);
    setTimeout(() => setCoverGone(true), 1300);
  };


  const pad = (n) => String(n ?? 0).padStart(2, '0');
  const cd = left || { d: 0, h: 0, m: 0, s: 0 };

  return (
    <>
      <SvgDefs />

      {!coverGone && (
        <div id="cover" className={opened ? 'gone' : ''}>
          <Mandala className="cmandala" />
          <div className="cglow" />
          <div className="cinner">
            <Orn className="orn cflour" />
            <h1><Leg text={t('cover_t')} /></h1>
            <p className="cnames"><Leg text={t('names')} /></p>
            <button id="open" onClick={open}>{t('open')}</button>
            <LangToggle lang={lang} setLang={setLang} />
          </div>
        </div>
      )}

      <LangToggle lang={lang} setLang={setLang} id="toplang" />

      <audio ref={audioRef} src="/music/wedding.mp3" loop preload="auto" autoPlay onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setHasMusic(false)} />
      {hasMusic && (
        <button id="music" type="button" onClick={toggleMusic} aria-label={playing ? 'Pause music' : 'Play music'}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M11 5 6 9H2v6h4l5 4V5z" />
            {playing ? <path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" /> : <path d="m22 9-6 6m0-6 6 6" />}
          </svg>
        </button>
      )}

      <div id="wm" />
      <div className="dust">
        {dust.map(({ sway, ...d }, i) => (
          <i key={i} style={d}><b style={{ animationDuration: sway }} /></i>
        ))}
      </div>

      <main>
        {/* HOME */}
        <section className="sec" id="home">
          <Mandala className="hmandala" />
          <Rv as="h1" className="hero-t"><Leg text={t('hero_t')} /></Rv>
          <Rv className="fam" delay=".15s">
            <div><span><Lines text={t('bride_l')} /></span><b><Leg text={t('bride')} /></b></div>
            <div><span><Lines text={t('groom_l')} /></span><b><Leg text={t('groom')} /></b></div>
          </Rv>
          <Rv className="couple" variant="rv-z" delay=".2s">
            <img src="/art/couple.webp" width="1200" height="1013" alt={t('names')} />
          </Rv>
          <Rv as="p" className="tag">{t('tag')}</Rv>
          <Rv as="p" className="year">{WEDDING.year}</Rv>
          <Rv className="dateRow">
            <div>{t('month')}</div><div className="big">{WEDDING.day}</div><div>{t('day')}</div>
          </Rv>
          <Rv as="p" style={{ marginTop: '.4rem' }}>{t('time')}</Rv>
          {lang === 'si' && <Rv as="p" className="venue-n">{t('venue')}</Rv>}
          <Rv as="p"><Lines text={t('msg')} /></Rv>
          <Rv as="p" style={{ color: 'var(--muted)', fontSize: '.95rem' }}>{t('poruwa')}</Rv>
        </section>

        {/* COUNTDOWN */}
        <section className="sec" id="count">
          <Rv as="p" className="eyebrow">COUNTDOWN</Rv>
          <Rv as="h2">{t('cd_t')}</Rv>
          <Rv><Orn /></Rv>
          <Rv className="cd" variant="rv-z">
            {[['d', 'days'], ['h', 'hours'], ['m', 'mins'], ['s', 'secs']].map(([k, label]) => (
              <div key={k}>
                <strong key={pad(cd[k])} className="tick">{pad(cd[k])}</strong>
                <hr /><span>{t(label)}</span>
              </div>
            ))}
          </Rv>
          <Rv as="p" style={{ color: 'var(--muted)', fontSize: '.95rem' }}>{t('cd_d')}</Rv>
        </section>

        {/* EVENTS */}
        <section className="sec" id="events">
          {lang === 'si' && <Rv as="p" className="eyebrow">EVENT DETAILS</Rv>}
          <Rv as="h2">{t('ev_t')}</Rv>
          <Rv><Orn /></Rv>
          <Rv className="arch" variant="rv-z">
            <div className="ico"><Icon id="i-gate" /></div>
            <h3>{t('ev_h')}</h3>
            <p>{t('ev_v')}</p>
            <hr />
            <p>{t('ev_p')}</p>
            <p>{t('ev_m')}</p>
          </Rv>
        </section>

        {/* VENUE */}
        <section className="sec" id="venue">
          {lang === 'si' && <Rv as="p" className="eyebrow">LOCATION</Rv>}
          <Rv as="h2">{t('lo_t')}</Rv>
          <Rv><Orn /></Rv>
          <Rv className="vcard" variant="rv-z">
            <div className="map">
              <iframe loading="lazy" title="Map" src={`https://maps.google.com/maps?q=${WEDDING.mapQuery}&output=embed`} />
            </div>
            <div className="in">
              <b>{t('venue')}</b>
              <span className="hall">{t('hall')}</span>
              <small>{t('addr')}</small>
            </div>
          </Rv>
          <Rv as="a" className="btn" target="_blank" rel="noopener noreferrer" href={`https://maps.google.com/?q=${WEDDING.mapQuery}`}>
            <Icon id="i-pin" /><span>{t('dir')}</span>
          </Rv>
        </section>

        {/* RSVP */}
        <section className="sec" id="rsvp">
          <Rv as="p" className="eyebrow">RSVP</Rv>
          <Rv as="h2">{t('rs_t')}</Rv>
          <Rv><Orn /></Rv>
          <Rv as="p">{t('rs_m')}</Rv>
          <Rv as="p" style={{ color: 'var(--gold-d)', fontWeight: 700, fontSize: '.95rem' }}>{t('rs_by')}</Rv>
          {!sent ? (
            <Rv as="form" className="form" variant="rv-z" onSubmit={submitRsvp}>
              <label htmlFor="nm">{t('f_name')}</label>
              <input id="nm" name="name" type="text" required maxLength={80} placeholder={t('f_nm')} />
              <input name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px', opacity: 0 }} />
              <label>{t('f_att')}</label>
              <div className="two">
                <button type="button" className={`opt ${attend === 'yes' ? 'on' : ''}`} onClick={() => setAttend('yes')}>{t('yes')}</button>
                <button type="button" className={`opt ${attend === 'no' ? 'on' : ''}`} onClick={() => setAttend('no')}>{t('no')}</button>
              </div>
              <label style={{ textAlign: 'center' }}>{t('f_g')}</label>
              <div className="step">
                <button type="button" onClick={() => setGuests(Math.max(1, guests - 1))}>-</button>
                <output>{guests}</output>
                <button type="button" onClick={() => setGuests(Math.min(10, guests + 1))}>+</button>
              </div>
              {rsvpError && <p role="alert" style={{ color: '#a33', textAlign: 'center', marginTop: '1rem', fontSize: '.9rem' }}>{t('rs_err')}</p>}
              <button className="btn" type="submit" disabled={sending}><Icon id="i-send" /><span>{sending ? t('sending') : t('send')}</span></button>
            </Rv>
          ) : (
            <div id="thanks" style={{ display: 'block' }}>{t('thanks')}</div>
          )}
        </section>
      </main>

      <footer id="end">
        <Mandala className="fm" />
        <p className="eyebrow">SAVE THE DATE</p>
        <p className="d">{WEDDING.short}</p>
        <p>{t('ft_m')}</p>
        <div className="halo"><Orn /></div>
        <p className="fn"><Leg text={t('names')} /></p>
        <a className="call" href={`tel:${WEDDING.phones.groom}`}><Icon id="i-phone" /><span>{t('groom')}</span></a>
        <a className="call" href={`tel:${WEDDING.phones.bride}`}><Icon id="i-phone" /><span>{t('bride')}</span></a>
        <p className="credit">Made with ♥</p>
      </footer>

      <nav id="nav" aria-label="Sections">
        {[['home', 'i-home'], ['events', 'i-cal'], ['venue', 'i-pin'], ['rsvp', 'i-mail']].map(([id, ic]) => (
          <a key={id} href={`#${id}`} className={active === id ? 'on' : ''} aria-label={id}><Icon id={ic} /></a>
        ))}
      </nav>
    </>
  );
}

function SvgDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <linearGradient id="gg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#D8B45F" /><stop offset=".55" stopColor="#B98A2F" /><stop offset="1" stopColor="#8C6420" />
        </linearGradient>
        <symbol id="orn" viewBox="0 0 300 100">
          <g fill="url(#gg)">
            <path d="M150 8C166 28 168 50 150 72 132 50 134 28 150 8Z" />
            <path d="M150 72C150 50 162 34 182 24 190 46 176 66 150 72Z" />
            <path d="M150 72C150 50 138 34 118 24 110 46 124 66 150 72Z" />
            <path d="M150 74C176 74 198 62 208 42 224 54 212 76 150 78Z" />
            <path d="M150 74C124 74 102 62 92 42 76 54 88 76 150 78Z" />
          </g>
          <g fill="none" stroke="url(#gg)" strokeWidth="3" strokeLinecap="round">
            <path d="M138 84C110 74 90 92 62 84 40 78 30 92 14 82 8 78 12 70 20 72 26 74 24 80 18 80" />
            <path d="M162 84C190 74 210 92 238 84 260 78 270 92 286 82 292 78 288 70 280 72 274 74 276 80 282 80" />
            <path d="M138 84C146 90 154 90 162 84" />
          </g>
        </symbol>
        <symbol id="i-home" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" d="M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /></symbol>
        <symbol id="i-cal" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01" /></g></symbol>
        <symbol id="i-img" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3.5" y="4" width="17" height="16" rx="2.5" /><circle cx="9" cy="9.5" r="1.6" /><path d="m4 18 5-5 4 4 3-3 4 4" /></g></symbol>
        <symbol id="i-pin" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></g></symbol>
        <symbol id="i-mail" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="m3.5 7 8.5 6.5L20.5 7" /></g></symbol>
        <symbol id="i-send" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" d="m21 3-9.5 18-2.5-7.5L1.5 11z" /></symbol>
        <symbol id="i-phone" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></symbol>
        <symbol id="i-gate" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><path d="M3 6h18M5 9h14M6 6v14M18 6v14M10 20v-8h4v8" /></g></symbol>
        <symbol id="i-down" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" /></symbol>
      </defs>
    </svg>
  );
}
