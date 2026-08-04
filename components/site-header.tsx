'use client'

import { motion } from 'framer-motion'
import { DoorOpen } from 'lucide-react'
import Link from 'next/link'
import { BrandLogo } from '@/components/brand-logo'

const navLinks = [
  { href: '#que-es', label: 'El podcast' },
  { href: '#episodios', label: 'Episodios' },
  { href: '#sobre', label: 'Sobre Alejandro' },
]

export function SiteHeader() {
  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="fixed inset-x-0 top-0 z-50 border-b border-primary/10 bg-background/85 backdrop-blur-xl"
    >
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between px-6">
        <Link href="#" aria-label="El Chapuzón">
          <BrandLogo className="w-36 sm:w-40" priority />
        </Link>
        <nav aria-label="Navegación principal" className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-muted-foreground transition-colors hover:text-primary"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="#episodios"
            className="rounded-full border border-primary/15 px-5 py-2 text-sm font-medium text-primary transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
          >
            Escuchar
          </Link>
          <Link
            href="/admin"
            aria-label="Entrar al panel admin"
            title="Admin"
            className="inline-flex size-10 items-center justify-center rounded-full border border-primary/15 text-primary transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
          >
            <DoorOpen className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </motion.header>
  )
}
