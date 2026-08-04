import { Reveal } from '@/components/reveal'

const pillars = [
  {
    title: 'Profundidad',
    description: 'Conversaciones que exploran el porqué de las cosas.',
  },
  {
    title: 'Tiempo',
    description:
      'Sin prisas. Sin interrupciones. Sin la necesidad de resumirlo todo en treinta segundos.',
  },
  {
    title: 'Perspectiva',
    description: 'Cada episodio pretende abrir nuevas formas de entender el mundo.',
  },
]

export function Philosophy() {
  return (
    <section className="py-28 md:py-36">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <div className="mx-auto max-w-3xl text-center">
            <p className="mb-4 text-xs font-medium uppercase tracking-[0.28em] text-[color:var(--quiet-gold)]">
              Manifiesto
            </p>
            <h2 className="font-serif text-4xl tracking-tight text-primary text-balance md:text-5xl">
              Una forma distinta de conversar
            </h2>
          </div>
        </Reveal>
        <div className="mt-14 grid gap-4 md:grid-cols-3 md:gap-5">
          {pillars.map((pillar, index) => (
            <Reveal key={pillar.title} delay={index * 0.12}>
              <article className="flex h-full flex-col gap-5 rounded-[8px] border border-primary/10 bg-card p-8 shadow-sm shadow-primary/5 transition duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-xl hover:shadow-primary/8">
                <p className="text-xs font-medium uppercase tracking-[0.24em] text-[color:var(--quiet-gold)]">
                  0{index + 1}
                </p>
                <h3 className="font-serif text-3xl text-primary">{pillar.title}</h3>
                <p className="leading-relaxed text-muted-foreground text-pretty">
                  {pillar.description}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
