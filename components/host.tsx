import Image from 'next/image'
import { Reveal } from '@/components/reveal'

export function Host() {
  return (
    <section id="sobre" className="py-28 md:py-36">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-6 md:grid-cols-2 md:gap-20">
        <Reveal>
          <div className="relative mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-[8px] border border-primary/10 bg-secondary p-2 shadow-2xl shadow-primary/10">
            <Image
              src="/images/alejandro.png"
              alt="Alejandro González"
              fill
              sizes="(max-width: 768px) 100vw, 40vw"
              className="object-cover object-top p-2"
            />
          </div>
        </Reveal>
        <Reveal delay={0.15}>
          <div className="flex flex-col gap-6 border-l border-primary/10 pl-7">
            <p className="text-xs font-medium uppercase tracking-[0.28em] text-[color:var(--quiet-gold)]">
              Anfitrión
            </p>
            <h2 className="font-serif text-4xl tracking-tight text-primary text-balance md:text-5xl">
              Sobre Alejandro González
            </h2>
            <p className="text-lg leading-relaxed text-muted-foreground text-pretty">
              Alejandro González es el creador y anfitrión de El Chapuzón, un podcast donde las
              conversaciones buscan ir más allá de la superficie.
            </p>
            <p className="font-serif text-2xl italic leading-snug text-primary text-balance">
              Escuchar mejor para preguntar mejor.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
