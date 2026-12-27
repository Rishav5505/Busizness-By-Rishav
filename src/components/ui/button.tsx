import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/cn';

export const buttonVariants = cva('inline-flex items-center justify-center gap-2.5 rounded-full font-[600] [font-stretch:108%] whitespace-nowrap transition-colors duration-300 disabled:opacity-60 [&_svg]:size-[1.15em] [&_svg]:shrink-0', {
  variants: {
    variant: { solid: 'bg-blue text-white hover:bg-[#4a72ff]', light: 'bg-ink text-night hover:bg-white', line: 'border border-white/35 text-ink hover:bg-ink hover:text-night hover:border-ink', ghost: 'text-ink hover:bg-white/10' },
    size: { md: 'min-h-12 px-6 text-[1rem]', lg: 'min-h-15 px-8 text-[1.08rem]', icon: 'size-12' },
  }, defaultVariants: { variant: 'solid', size: 'lg' },
});
export function Button({ className, variant, size, asChild, ...p }: React.ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const C = asChild ? Slot : 'button'; return <C data-slot="button" className={cn(buttonVariants({ variant, size }), className)} {...p} />;
}
