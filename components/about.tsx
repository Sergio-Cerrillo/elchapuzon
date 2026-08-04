import { Reveal } from '@/components/reveal'

export function About() {
  return (
    <section id="que-es" className="bg-[color:var(--deep-surface)] py-28 text-primary-foreground md:py-36">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 md:grid-cols-[0.9fr_1.1fr] md:items-end">
        <Reveal>
          <div>
            <p className="mb-5 text-xs font-medium uppercase tracking-[0.28em] text-[color:var(--quiet-gold)]">
              El formato
            </p>
            <h2 className="font-serif text-4xl tracking-tight text-balance md:text-6xl">
              Conversaciones con fondo.
            </h2>
          </div>
        </Reveal>
        <Reveal delay={0.15}>
          <div className="border-l border-primary-foreground/20 pl-7">
            <p className="font-serif text-2xl italic leading-snug text-primary-foreground/95 text-balance md:text-3xl">
              El Chapuzón es un espacio para detenerse.
            </p>
            <p className="mt-7 text-lg leading-relaxed text-primary-foreground/70 text-pretty">
              Un lugar donde las conversaciones recuperan el tiempo que merecen y donde cada
              episodio busca ir más allá de los titulares, las respuestas rápidas y el contenido
              efímero.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
