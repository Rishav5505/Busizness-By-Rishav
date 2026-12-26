'use client';
import * as A from '@radix-ui/react-accordion';
import { Plus } from 'lucide-react';
import { cn } from '@/lib/cn';

export const Accordion = A.Root;
export const AccordionItem = ({ className, ...p }: React.ComponentProps<typeof A.Item>) => <A.Item className={cn('border-t border-line last:border-b', className)} {...p} />;
export const AccordionTrigger = ({ className, children, ...p }: React.ComponentProps<typeof A.Trigger>) => (
  <A.Header className="tracking-normal"><A.Trigger className={cn('group flex w-full items-center justify-between gap-6 py-7 text-left text-[clamp(1.15rem,1.7vw,1.5rem)] font-[480] leading-snug tracking-[-.02em] transition-colors hover:text-sky', className)} {...p}>{children}<Plus aria-hidden="true" className="size-6 shrink-0 text-soft transition-transform duration-500 ease-glide group-data-[state=open]:rotate-45" /></A.Trigger></A.Header>
);
export const AccordionContent = ({ children, ...p }: React.ComponentProps<typeof A.Content>) => <A.Content className="overflow-hidden data-[state=closed]:animate-[fold_.35s_ease] data-[state=open]:animate-[open_.45s_ease]" {...p}><div className="max-w-[62ch] pb-8 text-soft">{children}</div></A.Content>;
