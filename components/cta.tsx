import Link from 'next/link'
import { Reveal } from '@/components/reveal'

export function Cta() {
  return (
    <section className="bg-[color:var(--deep-surface)] py-28 md:py-36">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-9 px-6 text-center">
        <Reveal>
          <div>
            <p className="mb-5 text-xs font-medium uppercase tracking-[0.28em] text-[color:var(--quiet-gold)]">
              Nueva temporada
            </p>
            <h2 className="font-serif text-4xl tracking-tight text-primary-foreground text-balance md:text-6xl">
              ¿Preparado para darte un chapuzón?
            </h2>
          </div>
        </Reveal>
        <Reveal delay={0.15}>
          <Link
            href="#episodios"
            className="inline-block rounded-full bg-primary-foreground px-10 py-4 text-base font-medium text-primary shadow-xl shadow-black/20 transition-colors hover:bg-[color:var(--quiet-gold)] hover:text-primary"
          >
            Escuchar el podcast
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
