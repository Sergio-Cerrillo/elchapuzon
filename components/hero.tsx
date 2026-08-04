'use client'

import { motion, useReducedMotion } from 'framer-motion'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowDown, Play } from 'lucide-react'
import { BrandLogo } from '@/components/brand-logo'

function PortraitComposition() {
  const reduceMotion = useReducedMotion()

  return (
    <div aria-hidden="true" className="relative mx-auto aspect-[0.9] w-full max-w-[32rem]">
      <div className="absolute left-1/2 top-1/2 h-[92%] w-[92%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary/8" />
      <div
        className="absolute left-1/2 top-1/2 h-[78%] w-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[color:var(--quiet-gold)]/20"
        style={{ animation: reduceMotion ? undefined : 'chapuzon-orbit 28s linear infinite' }}
      />
      <motion.div
        className="absolute left-1/2 top-[46%] aspect-square w-[82%] -translate-x-1/2 -translate-y-1/2 rounded-[42%_58%_60%_40%/45%_40%_60%_55%] bg-gradient-to-br from-primary via-accent to-[color:var(--quiet-gold)] p-3 shadow-2xl shadow-primary/20"
        animate={
          reduceMotion
            ? undefined
            : {
              borderRadius: [
                '42% 58% 60% 40% / 45% 40% 60% 55%',
                '55% 45% 42% 58% / 55% 60% 40% 45%',
                '42% 58% 60% 40% / 45% 40% 60% 55%',
              ],
            }
        }
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
      >
        <motion.div
          className="h-full w-full rounded-[58%_42%_45%_55%/50%_55%_45%_50%] bg-background"
          animate={
            reduceMotion
              ? undefined
              : {
                borderRadius: [
                  '58% 42% 45% 55% / 50% 55% 45% 50%',
                  '45% 55% 58% 42% / 42% 48% 52% 58%',
                  '58% 42% 45% 55% / 50% 55% 45% 50%',
                ],
              }
          }
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
        />
      </motion.div>
      <motion.div
        className="absolute inset-x-[15%] bottom-[11%] top-[15%] overflow-hidden rounded-[48%_52%_50%_50%/42%_42%_58%_58%]"
        animate={reduceMotion ? undefined : { y: [0, -10, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Image
          src="/images/alejandro.png"
          alt=""
          fill
          sizes="(min-width: 1024px) 430px, 82vw"
          className="scale-105 object-cover object-top"
          priority
        />
        <div className="absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-background via-background/90 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-[28%] bg-background/80 blur-xl" />
      </motion.div>
      <div className="absolute inset-x-[-2%] bottom-[3%] z-10 h-[33%] bg-gradient-to-t from-background via-background/96 to-transparent blur-sm" />
      <div className="absolute inset-x-[2%] bottom-[8%] z-10 h-[21%] rounded-full bg-background/94 blur-2xl" />
      <motion.div
        className="absolute inset-x-[2%] bottom-[8%] z-20"
        initial={reduceMotion ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.55, ease: 'easeOut' }}
      >
        <BrandLogo className="mx-auto w-full max-w-[29rem]" priority />
      </motion.div>
    </div>
  )
}

export function Hero() {
  const reduceMotion = useReducedMotion()

  const fadeUp = (delay: number) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, delay, ease: [0.21, 0.47, 0.32, 0.98] as const },
  })

  return (
    <section className="relative isolate overflow-hidden bg-background pt-20 md:pt-18">
      <div className="absolute inset-x-0 top-18 h-px bg-gradient-to-r from-transparent via-primary/12 to-transparent" />
      <div className="absolute left-0 top-24 h-[34rem] w-[28rem] rounded-full bg-secondary/35 blur-3xl" />
      <div className="absolute right-0 top-24 h-[28rem] w-[24rem] rounded-full bg-primary/4 blur-3xl" />
      <div className="relative mx-auto grid min-h-[calc(100svh-4.5rem)] max-w-6xl items-center gap-12 px-6 py-16 lg:grid-cols-[1.04fr_0.96fr] lg:py-20">
        <div className="flex h-full flex-col items-start justify-center">
          <motion.p
            {...fadeUp(0)}
            className="mb-7 border-l border-[color:var(--quiet-gold)] pl-4 text-xs font-semibold uppercase tracking-[0.28em] text-accent"
          >
            Conversaciones que merecen la pena
          </motion.p>
          <motion.h1
            {...fadeUp(0.08)}
            className="max-w-3xl font-serif text-5xl italic leading-[0.98] text-primary text-balance sm:text-6xl md:text-7xl"
          >
            Conversaciones que merecen profundidad.
          </motion.h1>
          <motion.p
            {...fadeUp(0.24)}
            className="mt-7 max-w-xl text-lg leading-8 text-muted-foreground text-pretty"
          >
            Un podcast para escuchar con calma: ideas, personas e historias exploradas sin prisa,
            con intención y con una estética sonora cuidada.
          </motion.p>
          <motion.div {...fadeUp(0.4)} className="mt-9 flex flex-wrap gap-3">
            <Link
              href="#episodios"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3 text-sm font-medium text-primary-foreground shadow-xl shadow-primary/18 transition duration-300 hover:-translate-y-0.5 hover:bg-accent"
            >
              <Play className="size-4 fill-current" aria-hidden="true" />
              Escuchar el podcast
            </Link>
            <Link
              href="#que-es"
              className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-background/80 px-7 py-3 text-sm font-medium text-primary backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:border-primary/25 hover:bg-secondary"
            >
              Conocer el proyecto
              <ArrowDown className="size-4" aria-hidden="true" />
            </Link>
          </motion.div>
          <motion.div
            {...fadeUp(0.56)}
            className="mt-14 grid w-full max-w-xl grid-cols-3 border-y border-primary/10 py-5"
          >
            <div>
              <p className="font-serif text-3xl text-primary">+90</p>
              <p className="mt-1 text-xs uppercase tracking-[0.18em] text-muted-foreground">Minutos</p>
            </div>
            <div className="border-x border-primary/10 px-5">
              <p className="font-serif text-3xl text-primary">Sin</p>
              <p className="mt-1 text-xs uppercase tracking-[0.18em] text-muted-foreground">Prisa</p>
            </div>
            <div className="pl-5">
              <p className="font-serif text-3xl text-primary">Alta</p>
              <p className="mt-1 text-xs uppercase tracking-[0.18em] text-muted-foreground">Atención</p>
            </div>
          </motion.div>
        </div>
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.3, ease: 'easeOut' }}
        >
          <PortraitComposition />
        </motion.div>
      </div>
    </section>
  )
}
