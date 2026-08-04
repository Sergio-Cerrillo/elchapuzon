'use client'

import Image from 'next/image'
import { Play } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Reveal } from '@/components/reveal'
import {
  PODCASTS_STORAGE_KEY,
  defaultPodcasts,
  getPublishedPodcasts,
  type Podcast,
} from '@/lib/podcasts'

function EpisodeImage({ episode }: { episode: Podcast }) {
  const image = episode.image || '/placeholder.svg'

  if (image.startsWith('data:') || image.startsWith('http')) {
    return (
      <img
        src={image}
        alt=""
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
    )
  }

  return (
    <Image
      src={image}
      alt=""
      fill
      sizes="(max-width: 768px) 100vw, 33vw"
      className="object-cover transition-transform duration-500 group-hover:scale-105"
    />
  )
}

function EpisodeCard({ episode }: { episode: Podcast }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[8px] border border-primary/10 bg-card shadow-sm shadow-primary/5 transition duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-xl hover:shadow-primary/8">
      <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
        <EpisodeImage episode={episode} />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-primary/35 to-transparent" />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
          {episode.date} · {episode.duration}
        </p>
        <h3 className="font-serif text-2xl leading-tight text-primary text-balance">
          {episode.title}
        </h3>
        <p className="text-muted-foreground">
          {'Con '}
          {episode.guest}
        </p>
        <p className="line-clamp-3 leading-relaxed text-muted-foreground text-pretty">
          {episode.description}
        </p>
        <div className="mt-auto pt-4">
          <a
            href={episode.url || '#'}
            target={episode.url && episode.url !== '#' ? '_blank' : undefined}
            rel={episode.url && episode.url !== '#' ? 'noreferrer' : undefined}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-accent"
          >
            <Play className="size-4" aria-hidden="true" />
            Escuchar
          </a>
        </div>
      </div>
    </article>
  )
}

export function Episodes() {
  const [episodes, setEpisodes] = useState(() => getPublishedPodcasts(defaultPodcasts))

  useEffect(() => {
    function loadPodcasts() {
      const stored = window.localStorage.getItem(PODCASTS_STORAGE_KEY)

      if (!stored) {
        setEpisodes(getPublishedPodcasts(defaultPodcasts))
        return
      }

      try {
        setEpisodes(getPublishedPodcasts(JSON.parse(stored) as Podcast[]))
      } catch {
        setEpisodes(getPublishedPodcasts(defaultPodcasts))
      }
    }

    loadPodcasts()
    window.addEventListener('storage', loadPodcasts)
    window.addEventListener('podcasts-updated', loadPodcasts)

    return () => {
      window.removeEventListener('storage', loadPodcasts)
      window.removeEventListener('podcasts-updated', loadPodcasts)
    }
  }, [])

  return (
    <section id="episodios" className="bg-secondary py-28 md:py-36">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="mb-4 text-xs font-medium uppercase tracking-[0.28em] text-[color:var(--quiet-gold)]">
                Archivo
              </p>
              <h2 className="font-serif text-4xl tracking-tight text-primary text-balance md:text-5xl">
                Episodios
              </h2>
            </div>
            <p className="max-w-xl text-lg leading-relaxed text-muted-foreground text-pretty md:text-right">
              Conversaciones largas, honestas y sin prisa. Cada una, una invitación a sumergirse.
            </p>
          </div>
        </Reveal>
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {episodes.map((episode, index) => (
            <Reveal key={episode.title} delay={(index % 3) * 0.1}>
              <EpisodeCard episode={episode} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
