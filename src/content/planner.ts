import type { ShapeName } from '@/components/three/shapes';

/** The questions of the project planner. "need" must match a service title in site.ts, because the contact form uses it. */
export const PLANS: { id: string; name: string; need: string; shape: ShapeName; base: string[]; parts: string[] }[] = [
  { id: 'website', name: 'Website', need: 'Websites and web platforms', shape: 'screen', base: ['Design for phone and computer', 'Search engine setup'], parts: ['Blog', 'Contact and enquiry form', 'Booking calendar', 'Admin panel', 'Two languages', '3D opening scene', 'WhatsApp button', 'Newsletter'] },
  { id: 'store', name: 'Online store', need: 'Websites and web platforms', shape: 'layers', base: ['Products, cart and checkout', 'Order list for your team'], parts: ['Online payment', '3D product view', 'Discount codes', 'Stock tracking', 'Delivery updates', 'Customer accounts', 'Reviews', 'Invoices'] },
  { id: 'system', name: 'Business system', need: 'Custom business software', shape: 'tower', base: ['Secure login', 'Dashboard'], parts: ['Different roles', 'Approvals', 'Payments and invoices', 'Reports to Excel', 'Attendance', 'Customer records', 'Email or SMS alerts', 'Move old data'] },
  { id: 'ai', name: 'AI assistant', need: 'AI agents and assistants', shape: 'network', base: ['Answers from your documents', 'Test set to measure quality'], parts: ['On your website', 'On WhatsApp', 'Looks up orders', 'Books appointments', 'Hands over to a person', 'Hindi and English', 'Reads photos and PDFs', 'Usage report'] },
  { id: 'app', name: 'Mobile app', need: 'Mobile apps', shape: 'phone', base: ['Android app', 'Login by phone or email'], parts: ['iPhone version', 'Push notifications', 'Works offline', 'QR scanning', 'Maps and location', 'Online payment', 'Chat', 'Admin panel'] },
];
export const STAGES = ['Only an idea', 'Design is ready', 'Something exists already'] as const;
