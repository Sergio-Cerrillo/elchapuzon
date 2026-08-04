import Image from 'next/image'
import { cn } from '@/lib/utils'

type BrandLogoProps = {
  className?: string
  imageClassName?: string
  priority?: boolean
}

export function BrandLogo({ className, imageClassName, priority = false }: BrandLogoProps) {
  return (
    <span className={cn('relative block aspect-[1228/463]', className)}>
      <Image
        src="/images/logo-transparent.png"
        alt="El Chapuzón"
        fill
        sizes="(min-width: 768px) 420px, 280px"
        className={cn('object-contain object-left', imageClassName)}
        priority={priority}
      />
    </span>
  )
}
