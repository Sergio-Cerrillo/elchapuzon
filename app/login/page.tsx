'use client'

import { FormEvent, Suspense, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, CheckCircle2, LockKeyhole, LogIn } from 'lucide-react'
import { BrandLogo } from '@/components/brand-logo'

function LoginScreen() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const reduceMotion = useReducedMotion()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  async function submitLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      })

      if (!response.ok) {
        const result = (await response.json().catch(() => null)) as { error?: string } | null
        setError(result?.error || 'Usuario o clave de acceso incorrectos.')
        setIsLoading(false)
        return
      }

      setSuccess('Acceso concedido. Entrando al panel...')
      setTimeout(() => {
        router.push(searchParams.get('next') || '/admin')
        router.refresh()
      }, 450)
    } catch {
      setError('No se pudo validar el acceso. Inténtalo de nuevo.')
      setIsLoading(false)
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-background px-6 py-8 text-primary">
      <div className="absolute left-1/2 top-1/2 h-[42rem] w-[42rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary/8" />
      <div className="absolute right-[-10rem] top-[-8rem] h-[30rem] w-[30rem] rounded-full bg-secondary/70 blur-3xl" />
      <div className="absolute bottom-[-10rem] left-[-10rem] h-[32rem] w-[32rem] rounded-full bg-primary/5 blur-3xl" />

      <div className="relative mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl flex-col">
        <Link
          href="/"
          className="inline-flex w-fit items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Volver a la web
        </Link>

        <div className="grid flex-1 items-center gap-12 py-14 lg:grid-cols-[0.9fr_1.1fr]">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 28, filter: 'blur(14px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="hidden lg:block"
          >
            <p className="mb-6 border-l border-[color:var(--quiet-gold)] pl-4 text-xs font-semibold uppercase tracking-[0.28em] text-accent">
              Acceso privado
            </p>
            <h1 className="max-w-2xl font-serif text-6xl italic leading-none text-primary text-balance">
              Gestiona cada episodio con calma.
            </h1>
            <p className="mt-8 max-w-lg text-lg leading-8 text-muted-foreground text-pretty">
              Panel reservado para publicar podcasts, revisar miniaturas y mantener la web viva
              sin tocar código.
            </p>
          </motion.div>

          <motion.section
            initial={reduceMotion ? false : { opacity: 0, y: 28, scale: 0.985, filter: 'blur(14px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            transition={{ duration: 0.9, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto w-full max-w-md"
          >
            <div className="mb-8 flex justify-center">
              <motion.div
                className="relative flex size-28 items-center justify-center"
                animate={reduceMotion ? undefined : { y: [0, -6, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              >
                <div
                  className="absolute inset-0 rounded-full border border-primary/10"
                  style={{ animation: reduceMotion ? undefined : 'chapuzon-orbit 18s linear infinite' }}
                />
                <div className="absolute inset-3 rounded-full border border-[color:var(--quiet-gold)]/30" />
                <div className="absolute inset-6 rounded-full bg-primary shadow-xl shadow-primary/20" />
                <LockKeyhole className="relative size-7 text-primary-foreground" aria-hidden="true" />
              </motion.div>
            </div>

            <form
              onSubmit={submitLogin}
              className="border border-primary/10 bg-background/90 p-7 shadow-2xl shadow-primary/10 backdrop-blur-xl"
            >
              <BrandLogo className="mx-auto mb-7 w-64" priority />
              <div className="grid gap-4">
                <label className="grid gap-2 text-sm font-medium">
                  Usuario
                  <input
                    value={username}
                    onChange={(event) => {
                      setUsername(event.target.value)
                      setError('')
                      setSuccess('')
                    }}
                    autoComplete="username"
                    className="border border-primary/15 bg-background px-4 py-3 font-normal outline-none transition-colors focus:border-primary"
                    required
                  />
                </label>
                <label className="grid gap-2 text-sm font-medium">
                  Clave de acceso
                  <input
                    type="password"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value)
                      setError('')
                      setSuccess('')
                    }}
                    autoComplete="current-password"
                    className="border border-primary/15 bg-background px-4 py-3 font-normal outline-none transition-colors focus:border-primary"
                    required
                  />
                </label>
              </div>

              <div aria-live="polite" className="min-h-10">
                {error && (
                  <p className="mt-4 rounded-[8px] border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                    {error}
                  </p>
                )}
                {success && (
                  <p className="mt-4 inline-flex w-full items-center gap-2 rounded-[8px] border border-primary/15 bg-secondary px-4 py-3 text-sm text-primary">
                    <CheckCircle2 className="size-4" aria-hidden="true" />
                    {success}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-medium text-primary-foreground shadow-xl shadow-primary/15 transition-colors hover:bg-accent disabled:cursor-wait disabled:opacity-70"
              >
                {isLoading ? (
                  <span className="size-4 animate-spin rounded-full border-2 border-primary-foreground/35 border-t-primary-foreground" />
                ) : (
                  <LogIn className="size-4" aria-hidden="true" />
                )}
                {isLoading ? 'Verificando acceso' : 'Entrar al admin'}
              </button>
            </form>
          </motion.section>
        </div>
      </div>
    </main>
  )
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginScreen />
    </Suspense>
  )
}
