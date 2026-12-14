import 'server-only'
import { createHash } from 'node:crypto'
import type { Podcast } from './podcasts'

type PodcastRow = {
  id: string
  title: string
  guest: string
  duration: string
  published_at: string
  thumbnail_url: string | null
  overcast_url: string | null
  apple_podcast_url: string | null
  spotify_url: string | null
  amazon_music_url: string | null
  youtube_url: string | null
  description: string
  is_published: boolean
}

export class PodcastRequestError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

function supabaseUrl() {
  const { NEXT_PUBLIC_SUPABASE_URL } = process.env
  if (!NEXT_PUBLIC_SUPABASE_URL) throw new Error('Falta la URL de Supabase.')
  return new URL(NEXT_PUBLIC_SUPABASE_URL)
}

async function supabase(path: string, admin = false, init?: RequestInit) {
  const { NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY } = process.env
  const key = admin ? SUPABASE_SERVICE_ROLE_KEY : NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!key) throw new Error('Falta la configuración de Supabase.')

  const headers = new Headers(init?.headers)
  headers.set('apikey', key)
  if (key.startsWith('eyJ')) headers.set('Authorization', `Bearer ${key}`)
  const response = await fetch(new URL(path, supabaseUrl()), {
    ...init,
    headers,
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  })
  if (!response.ok) throw new Error(`Supabase respondió HTTP ${response.status}.`)
  return response
}

function fromRow(row: PodcastRow): Podcast {
  return {
    id: row.id,
    title: row.title,
    guest: row.guest,
    duration: row.duration,
    date: row.published_at,
    image: row.thumbnail_url ?? '',
    links: {
      overcast: row.overcast_url ?? '',
      apple: row.apple_podcast_url ?? '',
      spotify: row.spotify_url ?? '',
      amazon: row.amazon_music_url ?? '',
      youtube: row.youtube_url ?? '',
    },
    description: row.description,
    published: row.is_published,
  }
}

const table = '/rest/v1/podcasts'
const order = 'published_at.desc,sort_order.asc,created_at.desc,id.asc'

export async function listPodcasts(admin = false) {
  const filters = new URLSearchParams({ select: '*', order })
  if (!admin) filters.set('is_published', 'eq.true')
  const response = await supabase(`${table}?${filters}`, admin)
  return ((await response.json()) as PodcastRow[]).map(fromRow)
}

function trimmed(value: unknown, limit: number, required = false) {
  if (typeof value !== 'string') throw new PodcastRequestError(400, 'Revisa los campos del episodio.')
  const text = value.trim()
  if (text.length > limit || (required && !text)) throw new PodcastRequestError(400, 'Revisa los campos del episodio.')
  return text
}

function listeningUrl(value: unknown) {
  const url = trimmed(value, 2048)
  if (!url || url === '#') return null
  if (!/^https?:\/\/[^\s]+$/i.test(url)) throw new PodcastRequestError(400, 'Usa enlaces que empiecen por http:// o https://.')
  return url
}

async function thumbnailUrl(value: unknown) {
  const image = trimmed(value, 3_900_000)
  if (!image) return null
  if (/^\/(?!\/)[^\s\\]+$/.test(image)) return image
  if (!image.startsWith('data:')) return listeningUrl(image)

  const match = /^data:image\/webp;base64,([A-Za-z0-9+/]+={0,2})$/.exec(image)
  if (!match) throw new PodcastRequestError(400, 'La miniatura debe estar en formato WebP.')
  const data = Buffer.from(match[1], 'base64')
  if (data.toString('ascii', 0, 4) !== 'RIFF' || data.toString('ascii', 8, 12) !== 'WEBP') {
    throw new PodcastRequestError(400, 'La miniatura debe estar en formato WebP.')
  }

  const bucket = encodeURIComponent(process.env.SUPABASE_PODCAST_THUMBNAILS_BUCKET || 'podcast-thumbnails')
  const filename = `${createHash('sha256').update(data).digest('hex')}.webp`
  await supabase(`/storage/v1/object/${bucket}/${filename}`, true, {
    method: 'POST',
    headers: { 'Content-Type': 'image/webp', 'x-upsert': 'true' },
    body: new Uint8Array(data),
  })
  return new URL(`/storage/v1/object/public/${bucket}/${filename}`, supabaseUrl()).href
}

function validatePodcastId(id: string | undefined) {
  if (!id || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id)) {
    throw new PodcastRequestError(400, 'El identificador del episodio no es válido.')
  }
}

export async function savePodcast(input: Partial<Omit<Podcast, 'id'>>, id?: string) {
  if (id !== undefined) validatePodcastId(id)
  if (typeof input.published !== 'boolean') throw new PodcastRequestError(400, 'Indica si el episodio es público.')
  const date = trimmed(input.date, 10)
  const parsedDate = new Date(date)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date) {
    throw new PodcastRequestError(400, 'Introduce una fecha válida.')
  }

  const record = {
    title: trimmed(input.title, 250, true),
    guest: trimmed(input.guest, 250, true),
    duration: trimmed(input.duration, 80),
    published_at: date,
    description: trimmed(input.description, 10000, true),
    is_published: input.published,
    overcast_url: listeningUrl(input.links?.overcast),
    apple_podcast_url: listeningUrl(input.links?.apple),
    spotify_url: listeningUrl(input.links?.spotify),
    amazon_music_url: listeningUrl(input.links?.amazon),
    youtube_url: listeningUrl(input.links?.youtube),
    thumbnail_url: await thumbnailUrl(input.image),
  }

  await mutatePodcast(id ? 'PATCH' : 'POST', id, record)
}

export async function mutatePodcast(method: 'POST' | 'PATCH' | 'DELETE', id?: string, data?: object) {
  if (method !== 'POST') validatePodcastId(id)

  const response = await supabase(id ? `${table}?id=eq.${id}` : table, true, {
    method,
    headers: { 'Content-Type': 'application/json', Prefer: 'return=representation' },
    body: data ? JSON.stringify(data) : undefined,
  })
  const rows = await response.json() as PodcastRow[]
  if (!rows.length) throw new PodcastRequestError(404, 'No se encontró el episodio.')
}
