import { Playfair_Display, Quattrocento } from 'next/font/google'
import { Landing } from '@/components/landing'
import { listPodcasts } from '@/lib/supabase-podcasts'
import './landing.css'

export const dynamic = 'force-dynamic'

const display = Playfair_Display({
  subsets: ['latin'],
  weight: ['700', '900'],
  style: ['normal', 'italic'],
  variable: '--font-landing-display',
})

const text = Quattrocento({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-landing-text',
})

export default async function Home() {
  let episodes = null
  try {
    episodes = await listPodcasts()
  } catch (error) {
    console.error('Error al cargar los podcasts:', error instanceof Error ? error.message : 'Error desconocido')
  }

  return <div className={`${display.variable} ${text.variable}`}><Landing episodes={episodes} /></div>
}
