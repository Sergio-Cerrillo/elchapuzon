export type PodcastLinks = {
  overcast: string
  apple: string
  spotify: string
  amazon: string
  youtube: string
}

export type Podcast = {
  id: string
  title: string
  guest: string
  duration: string
  date: string
  image: string
  links: PodcastLinks
  description: string
  published: boolean
}

export const PODCASTS_STORAGE_KEY = 'el-chapuzon-podcasts'

export const emptyPodcastLinks: PodcastLinks = {
  overcast: '',
  apple: '',
  spotify: '',
  amazon: '',
  youtube: '',
}

const exampleLinks: PodcastLinks = {
  overcast: '#',
  apple: '#',
  spotify: '#',
  amazon: '#',
  youtube: '#',
}

export const defaultPodcasts: Podcast[] = [
  {
    id: 'pensar-despacio',
    title: 'El arte de pensar despacio',
    guest: 'Marta Ríos',
    duration: '1 h 42 min',
    date: '12 de marzo de 2026',
    image: '/images/episode-1.png',
    links: exampleLinks,
    description:
      'Una conversación sobre atención, profundidad y la posibilidad de recuperar un ritmo más humano para pensar.',
    published: true,
  },
  {
    id: 'inmediatez',
    title: '¿Qué perdimos con la inmediatez?',
    guest: 'Daniel Cortés',
    duration: '2 h 05 min',
    date: '26 de febrero de 2026',
    image: '/images/episode-2.png',
    links: exampleLinks,
    description:
      'Una mirada pausada a la velocidad contemporánea, sus promesas y todo lo que deja fuera.',
    published: true,
  },
  {
    id: 'curiosidad',
    title: 'La curiosidad como brújula',
    guest: 'Lucía Ferrer',
    duration: '1 h 28 min',
    date: '12 de febrero de 2026',
    image: '/images/episode-3.png',
    links: exampleLinks,
    description:
      'Un episodio sobre preguntas fértiles, caminos laterales y formas de seguir aprendiendo.',
    published: true,
  },
]

type LegacyPodcast = Omit<Podcast, 'links'> & {
  links?: Partial<PodcastLinks>
  url?: string
}

export function normalizePodcast(podcast: LegacyPodcast): Podcast {
  const fallbackUrl = podcast.url || ''

  return {
    ...podcast,
    links: {
      overcast: podcast.links?.overcast || '',
      apple: podcast.links?.apple || '',
      spotify: podcast.links?.spotify || fallbackUrl,
      amazon: podcast.links?.amazon || '',
      youtube: podcast.links?.youtube || '',
    },
  }
}

export function getPublishedPodcasts(podcasts: Podcast[]) {
  return podcasts.map(normalizePodcast).filter((podcast) => podcast.published)
}
