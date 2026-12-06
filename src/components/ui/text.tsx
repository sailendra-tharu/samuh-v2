import type { HTMLAttributes, ReactNode } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const textVariants = cva('', {
  variants: {
    size: {
      xs: 'text-xs',
      sm: 'text-sm',
      base: 'text-base',
      lg: 'text-lg',
      xl: 'text-xl',
      '2xl': 'text-2xl',
      '3xl': 'text-3xl',
      '4xl': 'text-4xl',
      hero: 'text-[clamp(42px,6.1vw,102px)]',
      section: 'text-[clamp(24px,2.75vw,46px)]',
      bodyLarge: 'text-[clamp(16px,1.5vw,25px)]',
    },
    weight: {
      regular: 'font-normal',
      medium: 'font-medium',
      semibold: 'font-semibold',
      bold: 'font-bold',
      extrabold: 'font-extrabold',
    },
    leading: {
      none: 'leading-none',
      tight: 'leading-tight',
      snug: 'leading-snug',
      normal: 'leading-normal',
      relaxed: 'leading-relaxed',
    },
  },
  defaultVariants: {
    size: 'base',
    weight: 'regular',
  },
})

export type TextElement = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span' | 'strong' | 'small' | 'b'

type TextProps = HTMLAttributes<HTMLElement> &
  VariantProps<typeof textVariants> & {
    as?: TextElement
    children?: ReactNode
  }

export function Text({
  as: Element = 'p',
  size,
  weight,
  leading,
  className,
  children,
  ...props
}: TextProps) {
  return (
    <Element
      className={cn(textVariants({ size, weight, leading }), className)}
      {...props}
    >
      {children}
    </Element>
  )
}

export { textVariants }
