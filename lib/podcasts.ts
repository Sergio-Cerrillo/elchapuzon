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

export const emptyPodcastLinks: PodcastLinks = {
  overcast: '',
  apple: '',
  spotify: '',
  amazon: '',
  youtube: '',
}

export function formatPodcastDate(date: string) {
  return date ? new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date)) : ''
}
