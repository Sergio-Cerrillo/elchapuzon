'use client'

import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, Edit3, Eye, EyeOff, ImagePlus, LogOut, Plus, Save, Trash2 } from 'lucide-react'
import { BrandLogo } from '@/components/brand-logo'
import {
  emptyPodcastLinks,
  formatPodcastDate,
  type Podcast,
  type PodcastLinks,
} from '@/lib/podcasts'

type PodcastForm = Omit<Podcast, 'id'>

const emptyForm: PodcastForm = {
  title: '',
  guest: '',
  duration: '',
  date: '',
  image: '',
  links: emptyPodcastLinks,
  description: '',
  published: true,
}

const MAX_THUMBNAIL_SOURCE_SIZE = 8 * 1024 * 1024
const MAX_THUMBNAIL_DIMENSION = 1200
const THUMBNAIL_QUALITY = 0.78

async function podcastsRequest<T>(method: 'GET' | 'POST' | 'PATCH' | 'DELETE', id?: string, data?: object): Promise<T> {
  const url = id ? `/api/admin/podcasts?id=${encodeURIComponent(id)}` : '/api/admin/podcasts'
  const response = await fetch(url, {
    method,
    headers: data ? { 'Content-Type': 'application/json' } : undefined,
    body: data ? JSON.stringify(data) : undefined,
    cache: 'no-store',
  })
  const result = await response.json()
  if (!response.ok) throw new Error(result.error ?? 'No se pudo completar la operación.')
  return result
}

function loadImage(file: File) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new window.Image()
    const url = URL.createObjectURL(file)

    image.onload = () => {
      URL.revokeObjectURL(url)
      resolve(image)
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('No se pudo leer la imagen.'))
    }
    image.src = url
  })
}

async function resizeThumbnail(file: File) {
  if (file.size > MAX_THUMBNAIL_SOURCE_SIZE) {
    throw new Error('La miniatura no puede superar 8 MB.')
  }

  const image = await loadImage(file)
  const scale = Math.min(1, MAX_THUMBNAIL_DIMENSION / Math.max(image.width, image.height))
  const width = Math.round(image.width * scale)
  const height = Math.round(image.height * scale)
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')

  if (!context) {
    throw new Error('No se pudo optimizar la imagen.')
  }

  canvas.width = width
  canvas.height = height
  context.drawImage(image, 0, 0, width, height)

  return canvas.toDataURL('image/webp', THUMBNAIL_QUALITY)
}

export default function AdminPage() {
  const router = useRouter()
  const reduceMotion = useReducedMotion()
  const [podcasts, setPodcasts] = useState<Podcast[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<PodcastForm>(emptyForm)
  const [thumbnailMessage, setThumbnailMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const publishedCount = useMemo(
    () => podcasts.filter((podcast) => podcast.published).length,
    [podcasts],
  )

  useEffect(() => {
    let active = true
    podcastsRequest<Podcast[]>('GET')
      .then((items) => { if (active) setPodcasts(items) })
      .catch(() => { if (active) setError('No se pudieron cargar los episodios de Supabase.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  async function saveChange(change: () => Promise<unknown>, onSaved?: () => void) {
    setSaving(true)
    setError('')
    try {
      await change()
      onSaved?.()
      try {
        setPodcasts(await podcastsRequest<Podcast[]>('GET'))
      } catch {
        setError('El cambio se guardó. Recarga la página para actualizar la lista.')
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'No se pudo guardar el cambio.')
    } finally {
      setSaving(false)
    }
  }

  function updateField<K extends keyof PodcastForm>(key: K, value: PodcastForm[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function updateLinkField(key: keyof PodcastLinks, value: string) {
    setForm((current) => ({
      ...current,
      links: {
        ...current.links,
        [key]: value,
      },
    }))
  }

  function resetForm() {
    setEditingId(null)
    setForm(emptyForm)
    setThumbnailMessage('')
  }

  function submitPodcast(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return
    void saveChange(
      () => podcastsRequest(editingId ? 'PATCH' : 'POST', editingId ?? undefined, form),
      resetForm,
    )
  }

  function editPodcast(podcast: Podcast) {
    const { id, ...fields } = podcast
    setEditingId(id)
    setForm(fields)
    setThumbnailMessage('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function deletePodcast(id: string) {
    if (!window.confirm('¿Eliminar este episodio de Supabase?')) return
    void saveChange(() => podcastsRequest('DELETE', id), () => {
      if (editingId === id) resetForm()
    })
  }

  function togglePublished(podcast: Podcast) {
    const published = !podcast.published
    void saveChange(() => podcastsRequest('PATCH', podcast.id, { published }), () => {
      if (editingId === podcast.id) updateField('published', published)
    })
  }

  async function uploadThumbnail(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]

    if (!file) return

    setThumbnailMessage('')

    try {
      const resizedImage = await resizeThumbnail(file)
      updateField('image', resizedImage)
      setThumbnailMessage('Miniatura optimizada a WebP antes de guardarse.')
    } catch (error) {
      setThumbnailMessage(error instanceof Error ? error.message : 'No se pudo optimizar la miniatura.')
    } finally {
      event.target.value = ''
    }
  }

  async function logout() {
    await fetch('/api/logout', { method: 'POST' })
    router.push('/login')
    router.refresh()
  }

  const surfaceMotion = (delay = 0) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 22, scale: 0.985, filter: 'blur(10px)' },
    animate: { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' },
    transition: { duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] as const },
  })

  return (
    <main className="min-h-screen bg-background px-6 py-8 text-primary">
      <div className="mx-auto max-w-6xl">
        <motion.header
          {...surfaceMotion(0)}
          className="flex flex-col gap-6 border-b border-primary/10 pb-8 md:flex-row md:items-center md:justify-between"
        >
          <div>
            <Link
              href="/"
              className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Volver a la web
            </Link>
            <BrandLogo className="w-56" priority />
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="grid grid-cols-2 gap-3 text-right">
              <div className="border border-primary/10 bg-card px-5 py-4">
                <p className="text-3xl font-semibold">{podcasts.length}</p>
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Total</p>
              </div>
              <div className="border border-primary/10 bg-card px-5 py-4">
                <p className="text-3xl font-semibold">{publishedCount}</p>
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Publicados</p>
              </div>
            </div>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-primary/15 px-5 py-3 text-sm font-medium text-primary transition-colors hover:bg-secondary"
            >
              <LogOut className="size-4" aria-hidden="true" />
              Salir
            </button>
          </div>
        </motion.header>

        {error && <p role="alert" className="mt-4 text-destructive">{error}</p>}
        <section className="grid gap-8 py-10 lg:grid-cols-[0.9fr_1.1fr]">
          <motion.form
            {...surfaceMotion(0.08)}
            onSubmit={submitPodcast}
            className="h-fit border border-primary/10 bg-card p-6 shadow-sm shadow-primary/5"
          >
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.24em] text-[color:var(--quiet-gold)]">
                  Admin
                </p>
                <h1 className="mt-2 font-serif text-4xl tracking-tight">
                  {editingId ? 'Editar podcast' : 'Nuevo podcast'}
                </h1>
              </div>
              <button
                type="button"
                onClick={resetForm}
                className="rounded-full border border-primary/15 px-4 py-2 text-sm text-primary transition-colors hover:bg-secondary"
              >
                Limpiar
              </button>
            </div>

            <div className="grid gap-4">
              <label className="grid gap-2 text-sm font-medium">
                Título
                <input
                  required
                  value={form.title}
                  onChange={(event) => updateField('title', event.target.value)}
                  className="border border-primary/15 bg-background px-4 py-3 font-normal outline-none transition-colors focus:border-primary"
                />
              </label>
              <label className="grid gap-2 text-sm font-medium">
                Invitado
                <input
                  required
                  value={form.guest}
                  onChange={(event) => updateField('guest', event.target.value)}
                  className="border border-primary/15 bg-background px-4 py-3 font-normal outline-none transition-colors focus:border-primary"
                />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-2 text-sm font-medium">
                  Fecha de publicación
                  <input
                    required
                    type="date"
                    value={form.date}
                    onChange={(event) => updateField('date', event.target.value)}
                    className="border border-primary/15 bg-background px-4 py-3 font-normal outline-none transition-colors focus:border-primary"
                  />
                </label>
                <label className="grid gap-2 text-sm font-medium">
                  Duración
                  <input
                    value={form.duration}
                    onChange={(event) => updateField('duration', event.target.value)}
                    placeholder="1 h 42 min"
                    className="border border-primary/15 bg-background px-4 py-3 font-normal outline-none transition-colors focus:border-primary"
                  />
                </label>
              </div>
              <div className="grid gap-4">
                <p className="text-sm font-medium">Enlaces de escucha</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="grid gap-2 text-sm font-medium">
                    Overcast
                    <input
                      value={form.links.overcast}
                      onChange={(event) => updateLinkField('overcast', event.target.value)}
                      placeholder="https://overcast.fm/..."
                      className="border border-primary/15 bg-background px-4 py-3 font-normal outline-none transition-colors focus:border-primary"
                    />
                  </label>
                  <label className="grid gap-2 text-sm font-medium">
                    Apple Podcast
                    <input
                      value={form.links.apple}
                      onChange={(event) => updateLinkField('apple', event.target.value)}
                      placeholder="https://podcasts.apple.com/..."
                      className="border border-primary/15 bg-background px-4 py-3 font-normal outline-none transition-colors focus:border-primary"
                    />
                  </label>
                  <label className="grid gap-2 text-sm font-medium">
                    Spotify
                    <input
                      value={form.links.spotify}
                      onChange={(event) => updateLinkField('spotify', event.target.value)}
                      placeholder="https://open.spotify.com/..."
                      className="border border-primary/15 bg-background px-4 py-3 font-normal outline-none transition-colors focus:border-primary"
                    />
                  </label>
                  <label className="grid gap-2 text-sm font-medium">
                    Amazon Music
                    <input
                      value={form.links.amazon}
                      onChange={(event) => updateLinkField('amazon', event.target.value)}
                      placeholder="https://music.amazon.com/..."
                      className="border border-primary/15 bg-background px-4 py-3 font-normal outline-none transition-colors focus:border-primary"
                    />
                  </label>
                  <label className="grid gap-2 text-sm font-medium">
                    YouTube
                    <input
                      value={form.links.youtube}
                      onChange={(event) => updateLinkField('youtube', event.target.value)}
                      placeholder="https://youtube.com/..."
                      className="border border-primary/15 bg-background px-4 py-3 font-normal outline-none transition-colors focus:border-primary"
                    />
                  </label>
                </div>
              </div>
              <label className="grid gap-2 text-sm font-medium">
                Miniatura
                <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
                  <input
                    value={form.image.startsWith('data:') ? 'Imagen subida desde archivo' : form.image}
                    onChange={(event) => updateField('image', event.target.value)}
                    placeholder="/images/episode-1.png o URL"
                    className="border border-primary/15 bg-background px-4 py-3 font-normal outline-none transition-colors focus:border-primary"
                  />
                  <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-primary/15 px-5 py-3 text-sm transition-colors hover:bg-secondary">
                    <ImagePlus className="size-4" aria-hidden="true" />
                    Subir
                    <input type="file" accept="image/*" onChange={uploadThumbnail} className="sr-only" />
                  </label>
                </div>
                {thumbnailMessage && (
                  <p className="text-xs leading-relaxed text-muted-foreground">{thumbnailMessage}</p>
                )}
              </label>
              <label className="grid gap-2 text-sm font-medium">
                Texto del episodio
                <textarea
                  required
                  value={form.description}
                  onChange={(event) => updateField('description', event.target.value)}
                  rows={5}
                  className="resize-none border border-primary/15 bg-background px-4 py-3 font-normal leading-relaxed outline-none transition-colors focus:border-primary"
                />
              </label>
              <label className="flex items-center gap-3 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(event) => updateField('published', event.target.checked)}
                  className="size-4 accent-primary"
                />
                Publicar en la web
              </label>
            </div>

            <button
              type="submit"
              disabled={loading || saving}
              className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-accent"
            >
              {editingId ? <Save className="size-4" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />}
              {saving ? 'Guardando…' : editingId ? 'Guardar cambios' : 'Crear podcast'}
            </button>
          </motion.form>

          <motion.div {...surfaceMotion(0.14)} className="space-y-4">
            {loading && <p role="status">Cargando episodios…</p>}
            {!loading && !error && !podcasts.length && <p>Todavía no hay episodios.</p>}
            {podcasts.map((podcast) => (
              <motion.article
                key={podcast.id}
                layout
                className="grid gap-5 border border-primary/10 bg-card p-4 shadow-sm shadow-primary/5 md:grid-cols-[10rem_1fr_auto]"
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="aspect-[4/3] overflow-hidden bg-secondary">
                  <img src={podcast.image || '/placeholder.svg'} alt="" className="h-full w-full object-cover" />
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
                    {[formatPodcastDate(podcast.date), podcast.duration].filter(Boolean).join(' · ')}
                  </p>
                  <h2 className="mt-2 font-serif text-2xl leading-tight">{podcast.title}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Con {podcast.guest}</p>
                  <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                    {podcast.description}
                  </p>
                </div>
                <div className="flex items-center gap-2 md:flex-col md:items-end">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => togglePublished(podcast)}
                    className="inline-flex size-10 items-center justify-center rounded-full border border-primary/15 transition-colors hover:bg-secondary"
                    aria-label={podcast.published ? 'Ocultar podcast' : 'Publicar podcast'}
                    title={podcast.published ? 'Publicado' : 'Oculto'}
                  >
                    {podcast.published ? (
                      <Eye className="size-4" aria-hidden="true" />
                    ) : (
                      <EyeOff className="size-4" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => editPodcast(podcast)}
                    className="inline-flex size-10 items-center justify-center rounded-full border border-primary/15 transition-colors hover:bg-secondary"
                    aria-label="Editar podcast"
                    title="Editar"
                  >
                    <Edit3 className="size-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => deletePodcast(podcast.id)}
                    className="inline-flex size-10 items-center justify-center rounded-full border border-primary/15 text-destructive transition-colors hover:bg-secondary"
                    aria-label="Eliminar podcast"
                    title="Eliminar"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                </div>
              </motion.article>
            ))}
          </motion.div>
        </section>
      </div>
    </main>
  )
}
