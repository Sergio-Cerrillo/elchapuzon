import { SiteHeader } from '@/components/site-header'
import { Hero } from '@/components/hero'
import { About } from '@/components/about'
import { Philosophy } from '@/components/philosophy'
import { Episodes } from '@/components/episodes'
import { Host } from '@/components/host'
import { Cta } from '@/components/cta'
import { SiteFooter } from '@/components/site-footer'

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <About />
        <Philosophy />
        <Episodes />
        <Host />
        <Cta />
      </main>
      <SiteFooter />
    </>
  )
}
