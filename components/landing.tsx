'use client'

import Script from 'next/script'
import { ChevronDown, DoorOpen, Radio } from 'lucide-react'
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { formatPodcastDate, type Podcast, type PodcastLinks } from '@/lib/podcasts'
import { platformIcons } from './landing-icons'
import { WaterSurface } from './water-surface'

const sections = [
  ['top', '0 m', 'Superficie'],
  ['nuevo', '−2 m', 'Nuevo episodio'],
  ['idea', '−5 m', 'La idea'],
  ['episodios', '−9 m', 'Episodios'],
  ['alejandro', '−14 m', 'Quién está detrás'],
  ['newsletter', '−20 m', 'Newsletter'],
] as const

const channels = {
  youtube: ['YouTube', 'https://www.youtube.com/@elchapuzonpodcast', '#ff0033'],
  spotify: ['Spotify', 'https://open.spotify.com/show/3j3doMucHRbjN0Tur38XQl', '#1db954'],
  applepodcasts: ['Apple Podcasts', 'https://podcasts.apple.com/es/podcast/el-chapuz%C3%B3n/id1674137467', '#9933cc'],
  amazonmusic: ['Amazon Music', 'https://music.amazon.es/podcasts/3538e3b5-1b7f-42db-8005-a379a4826c4c/el-chapuzn', '#1a98ff'],
  instagram: ['Instagram', 'https://www.instagram.com/elchapuzonpodcast', '#e1306c'],
  tiktok: ['TikTok', 'https://www.tiktok.com/@elchapuzonpodcast', '#111'],
} as const

type Channel = keyof typeof channels
const listeningPlatforms = [
  ['youtube', 'youtube'],
  ['spotify', 'spotify'],
  ['apple', 'applepodcasts'],
  ['amazon', 'amazonmusic'],
  ['overcast', 'overcast'],
] as const

const channelGroups = [
  { title: 'La conversación entera', text: 'En vídeo, sin cortes.', links: ['youtube'] },
  { title: 'Solo el audio', text: 'Para el coche, el gimnasio o el paseo.', links: ['spotify', 'applepodcasts', 'amazonmusic'] },
  { title: 'Los mejores momentos', text: 'Píldoras en vertical de cada episodio.', links: ['instagram', 'tiktok', 'youtube'] },
] as const

const email = 'hola@elchapuzonpodcast.com'

function Platform({ channel, href, label, withText }: {
  channel: Channel | 'overcast'
  href?: string
  label?: string
  withText?: boolean
}) {
  const [name, url, color] = channel === 'overcast' ? ['Overcast', '', '#fc7e0f'] : channels[channel]
  const title = label ?? name
  return (
    <a className="social-link" href={href ?? url} target="_blank" rel="noopener noreferrer"
      aria-label={title} title={title} style={{ '--bc': color } as CSSProperties}>
      {channel === 'overcast' ? <Radio aria-hidden="true" /> : (
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={platformIcons[channel]} /></svg>
      )}
      {withText && title}
    </a>
  )
}

function activeLink(href: string) {
  return /^https?:\/\//i.test(href)
}

function Platforms({ links }: { links: PodcastLinks }) {
  return (
    <div className="plat">
      {listeningPlatforms.map(([key, channel]) => activeLink(links[key]) && (
        <Platform key={key} channel={channel} href={links[key]} withText
          label={key === 'youtube' ? 'Ver en YouTube' : undefined} />
      ))}
    </div>
  )
}

function Bubbles({ count }: { count: number }) {
  return (
    <div className="bub" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => {
        const size = 4 + (index * 7) % 13
        return <span key={index} style={{
          left: `${(9 + index * 37) % 100}%`,
          width: size, height: size,
          animationDuration: `${11 + (index * 5) % 14}s`,
          animationDelay: `-${(index * 7) % 21}s`,
        }} />
      })}
    </div>
  )
}

export function Landing({ episodes }: { episodes: Podcast[] | null }) {
  const published = episodes ?? []
  const [active, setActive] = useState('top')
  const [solid, setSolid] = useState(false)
  const depth = useRef<HTMLElement>(null)
  const contact = useRef<HTMLDialogElement>(null)
  const reason = useRef<HTMLSelectElement>(null)
  const featured = published[0]
  const featuredLink = featured && Object.values(featured.links).find(activeLink)

  useEffect(() => {
    const bands = Array.from(document.querySelectorAll<HTMLElement>('.chapuzon main > .band'))
    function updateDepth() {
      setSolid(scrollY > 40)
      const max = document.documentElement.scrollHeight - innerHeight
      const value = max > 0 ? Math.max(0, Math.min(20, scrollY / max * 20)) : 0
      if (depth.current) {
        depth.current.textContent = `${value < .05 ? '' : '−'}${value.toFixed(1).replace('.', ',')} m`
      }
      const current = bands.findLast((band) => band.getBoundingClientRect().top <= innerHeight * .48)
      setActive(current?.id === 'canales' ? 'episodios' : current?.id ?? 'top')
    }

    updateDepth()
    window.addEventListener('scroll', updateDepth, { passive: true })
    window.addEventListener('resize', updateDepth)
    const resize = new ResizeObserver(updateDepth)
    const page = document.querySelector('.chapuzon')
    if (page) resize.observe(page)
    return () => {
      window.removeEventListener('scroll', updateDepth)
      window.removeEventListener('resize', updateDepth)
      resize.disconnect()
    }
  }, [])

  function openContact(propose = false) {
    if (propose && reason.current) reason.current.selectedIndex = 0
    contact.current?.showModal()
  }

  function sendContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const subject = encodeURIComponent(String(fields.get('reason')))
    const body = encodeURIComponent(`${fields.get('message')}\n\n${fields.get('name')}\n${fields.get('email')}`)
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`
  }

  return (
    <div className="chapuzon">
      <nav className={solid ? 'solid' : undefined} aria-label="Navegación principal">
        <a href="#top" aria-label="Inicio"><img className="logo" src="/images/landing/mark.webp" alt="El Chapuzón" width="40" height="43" /></a>
        <ul>
          <li><a href="#idea">El podcast</a></li>
          <li><a href="#episodios">Episodios</a></li>
          <li><a href="#alejandro">Alejandro</a></li>
          <li><a href="#newsletter">Newsletter</a></li>
        </ul>
        <a className="btn listen" href="#nuevo">Escuchar</a>
        <a className="btn ghost admin-access" href="/admin" aria-label="Acceder a administración">
          <DoorOpen size={17} aria-hidden="true" /> Admin
        </a>
      </nav>

      <aside id="gauge" className={active === 'top' ? 'hide' : undefined} aria-label="Secciones" inert={active === 'top'}>
        {sections.map(([id, value, label]) => (
          <a key={id} href={`#${id}`} className={active === id ? 'on' : undefined}
            aria-current={active === id ? 'location' : undefined}>
            <b>{value}</b>{label}
          </a>
        ))}
      </aside>

      <main>
        <header className="band" id="top">
          <WaterSurface />
          <div className="wrap hero">
            <div>
              <h1>Somos las decisiones que tomamos</h1>
              <p>Un podcast que da voz a personas fuera del foco público. Conversaciones para descubrir sus historias, las decisiones que han marcado su camino y todo lo que pueden aportar a los demás.</p>
              <a className="btn" href="#nuevo">Descubre el podcast <ChevronDown size={18} aria-hidden="true" /></a>
            </div>
          </div>
        </header>

        <section className="band" id="nuevo" aria-label="Episodio destacado">
          {featured ? (
            <div className="wrap feat">
              <div className="shot">
                <img src={featured.image || '/placeholder.svg'} alt="" />
                {featuredLink && (
                  <a className="play" href={featuredLink} target="_blank" rel="noopener noreferrer" aria-label="Abrir el episodio">
                    <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4l15 8-15 8z" /></svg></span>
                  </a>
                )}
              </div>
              <div>
                <div className="kick">Nuevo episodio</div>
                <h2>{featured.title}</h2>
                <div className="guest">Con {featured.guest}</div>
                <p className="muted">{featured.description}</p>
                <Platforms links={featured.links} />
              </div>
            </div>
          ) : <div className="wrap"><h2>{episodes ? 'Próximamente' : 'Episodios no disponibles'}</h2><p>{episodes ? 'Los nuevos episodios aparecerán aquí.' : 'No se pudieron cargar los episodios. Vuelve a intentarlo en unos minutos.'}</p></div>}
        </section>

        <section className="band" id="idea">
          <Bubbles count={10} />
          <div className="wrap">
            <blockquote>Las historias que no suelen contarse también merecen ser escuchadas</blockquote>
            <p className="txt">Detrás de cada persona hay un camino. Queremos conocerlo y hacer de altavoz: de dónde viene, qué decisiones tomó, sus aciertos y sus errores, y todo lo que ha aprendido hasta llegar a ser quien es hoy.</p>
            <div className="steps">
              <div>
                <svg viewBox="0 0 56 56" aria-hidden="true">
                  <circle cx="28" cy="28" r="6" fill="#46d3c8" />
                  <circle cx="28" cy="28" r="14" fill="none" stroke="#46d3c8" strokeWidth="2" opacity=".6" />
                  <circle cx="28" cy="28" r="22" fill="none" stroke="#46d3c8" strokeWidth="2" opacity=".3" />
                </svg>
                <b>De dónde viene</b><span>Su origen y lo que le marcó.</span>
              </div>
              <div>
                <svg viewBox="0 0 56 56" aria-hidden="true">
                  <path d="M28 50V30M28 30 14 14M28 30l14-16" stroke="#46d3c8" strokeWidth="3" fill="none" strokeLinecap="round" />
                  <circle cx="14" cy="14" r="4" fill="#46d3c8" /><circle cx="42" cy="14" r="4" fill="#f3f6f7" />
                </svg>
                <b>Qué decidió</b><span>Sus decisiones, aciertos y errores.</span>
              </div>
              <div>
                <svg viewBox="0 0 56 56" aria-hidden="true">
                  <path d="M28 8c8 12 14 19 14 27a14 14 0 0 1-28 0c0-8 6-15 14-27z" fill="#46d3c8" />
                  <path d="M22 36a6 6 0 0 0 6 6" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                </svg>
                <b>Qué aprendió</b><span>Lo que puede aportarnos.</span>
              </div>
            </div>
          </div>
        </section>

        <section className="band" id="episodios">
          <Bubbles count={8} />
          <div className="wrap">
            <div className="head">
              <h2>Últimos episodios</h2>
              <p>Personas, trayectorias y decisiones. Cada episodio, una historia diferente.</p>
            </div>
            <div className="grid">
              {published.map((episode, index) => <EpisodeCard key={episode.id} episode={episode} featured={index === 0} />)}
              {Array.from({ length: episodes ? Math.max(0, 3 - published.length) : 0 }, (_, index) => (
                <article className="card" key={index}>
                  <div className="soon">Próximamente</div>
                  <div className="bd">
                    <h3>Nueva conversación en camino</h3>
                    <a className="go" href="#canales">Sigue el podcast →</a>
                  </div>
                </article>
              ))}
              <article className="card ask">
                <h3>¿A quién te gustaría escuchar?</h3>
                <p className="muted">Propón a alguien con una historia que merezca contarse.</p>
                <button className="btn ghost" onClick={() => openContact(true)}>Proponer invitado</button>
              </article>
            </div>
          </div>
        </section>

        <section className="band" id="canales">
          <div className="wrap">
            <div className="head"><h2>Escúchalo donde quieras</h2></div>
            <div className="ch">
              {channelGroups.map((group, index) => (
                <div key={group.title}>
                  <h3>{group.title}</h3><p>{group.text}</p>
                  <div className="ic">
                    {group.links.map((channel) => index === 2 && channel === 'youtube'
                      ? <Platform key={channel} channel={channel} href={`${channels.youtube[1]}/shorts`} label="YouTube Shorts" />
                      : <Platform key={channel} channel={channel} />)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="band" id="alejandro">
          <Bubbles count={8} />
          <div className="wrap ab">
            <div className="pic"><img src="/images/landing/alejandro.jpeg" alt="Alejandro González" loading="lazy" /></div>
            <div>
              <div className="k">Quién está detrás</div>
              <h2>Alejandro González</h2>
              <p className="big">Creo en el valor de las historias personales y en todo lo que podemos aprender de las experiencias de los demás. De ahí nace El Chapuzón: de querer escuchar, preguntar y dar visibilidad a personas que tienen mucho que aportar.</p>
            </div>
          </div>
        </section>

        <section className="band" id="newsletter">
          <Bubbles count={12} />
          <div className="wrap">
            <h2>No te pierdas lo que viene</h2>
            <p className="t">Nuevos episodios, próximos invitados y novedades de El Chapuzón.</p>
            <div className="newsletter-form">
              <div className="ml-embedded" data-form="2MiLT8" />
              <a className="btn newsletter-fallback" href="https://preview.mailerlite.io/forms/2828523/205278817138246994/share">
                Abrir formulario de suscripción
              </a>
            </div>
            <Script id="mailerlite-universal" strategy="afterInteractive">
              {`
                window.ml = window.ml || function () {
                  (window.ml.q = window.ml.q || []).push(arguments);
                };
                window.ml('account', '2828523');
                window.ml('enablePopups', false);
                const newsletterEmbed = document.querySelector('#newsletter .ml-embedded');
                if (newsletterEmbed) {
                  // MailerLite inserts the widget; set its theme before Google's script renders it.
                  const captchaObserver = new MutationObserver(() => {
                    const captcha = newsletterEmbed.querySelector('.g-recaptcha');
                    if (!captcha) return;
                    captcha.dataset.theme = 'dark';
                    if (newsletterEmbed.clientWidth < 304) captcha.dataset.size = 'compact';
                    captchaObserver.disconnect();
                  });
                  captchaObserver.observe(newsletterEmbed, { childList: true, subtree: true });
                }
                const mailerLiteScript = document.createElement('script');
                mailerLiteScript.async = true;
                mailerLiteScript.src = 'https://assets.mailerlite.com/js/universal.js';
                document.head.appendChild(mailerLiteScript);
              `}
            </Script>
          </div>
        </section>
      </main>

      <footer>
        <div className="ft">
          <small className="l">© {new Date().getFullYear()} El Chapuzón</small>
          <div>
            <img className="lg" src="/images/landing/logo.webp" alt="El Chapuzón, con Alejandro González" loading="lazy" />
            <div className="soc">
              {(Object.keys(channels) as Channel[]).map((channel) => <Platform key={channel} channel={channel} />)}
            </div>
          </div>
          <div className="r"><button className="footer-link" onClick={() => openContact()}>Contacto</button></div>
        </div>
      </footer>

      <div id="depth" className={active === 'top' ? undefined : 'off'} aria-hidden="true"><i />Profundidad <b ref={depth}>0,0 m</b></div>
      <dialog ref={contact} aria-labelledby="contact-title">
        <button className="x" onClick={() => contact.current?.close()} aria-label="Cerrar">×</button>
        <h2 id="contact-title">Hablemos</h2>
        <p className="muted">¿Quieres proponer un invitado, colaborar con el podcast o simplemente decirnos algo? Escríbenos.</p>
        <form onSubmit={sendContact}>
          <label htmlFor="c-reason">Motivo</label>
          <select id="c-reason" name="reason" ref={reason}>
            <option>Proponer un invitado</option><option>Colaboración o patrocinio</option>
            <option>Prensa</option><option>Otro</option>
          </select>
          <label htmlFor="c-name">Tu nombre</label>
          <input id="c-name" name="name" required autoComplete="name" />
          <label htmlFor="c-email">Tu correo</label>
          <input id="c-email" name="email" type="email" required autoComplete="email" />
          <label htmlFor="c-message">Mensaje</label>
          <textarea id="c-message" name="message" rows={5} required />
          <button className="btn" type="submit">Abrir en tu correo</button>
        </form>
        <p className="note">También puedes escribir a <a href={`mailto:${email}`}>{email}</a>.</p>
      </dialog>
    </div>
  )
}

function EpisodeCard({ episode, featured }: { episode: Podcast; featured: boolean }) {
  return (
    <article className="card">
      <img src={episode.image || '/placeholder.svg'} alt="" loading="lazy" />
      <div className="bd">
        {(episode.date || episode.duration) && <div className="kick">{[formatPodcastDate(episode.date), episode.duration].filter(Boolean).join(' · ')}</div>}
        <h3>{episode.title}</h3>
        <div className="g">Con {episode.guest}</div>
        <p>{episode.description}</p>
        {featured ? <a className="go" href="#nuevo">Ver episodio →</a> : <Platforms links={episode.links} />}
      </div>
    </article>
  )
}
