import Link from 'next/link'
import { BrandLogo } from '@/components/brand-logo'

const footerLinks = [
  { href: '#', label: 'Spotify' },
  { href: '#', label: 'YouTube' },
  { href: '#', label: 'Instagram' },
  { href: 'mailto:hola@elchapuzon.es', label: 'Contacto' },
]

export function SiteFooter() {
  return (
    <footer className="border-t border-primary/10 bg-background/80 py-12">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-8 px-6 md:flex-row md:justify-between">
        <Link href="#" aria-label="El Chapuzón">
          <BrandLogo className="w-44" />
        </Link>
        <nav aria-label="Enlaces del pie de página" className="flex flex-wrap justify-center gap-8">
          {footerLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-sm text-muted-foreground transition-colors hover:text-primary"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} El Chapuzón
        </p>
      </div>
    </footer>
  )
}
