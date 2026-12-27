import type { Entry } from '@/lib/ask';
import { FAQ, SERVICES, SOLUTIONS } from './site';

/** Ready answers for the Ask panel and for the AI call */
export const FIXED: Entry[] = [
  ...FAQ.map(([title, text]) => ({ title, text, href: '/contact' })),
  ...SERVICES.map(s => ({ title: s.title, text: s.text, href: `/services#${s.id}`, words: s.gets.join(' ') })),
  ...SOLUTIONS.map(s => ({ title: s.title, text: s.answer, href: `/solutions#${s.id}`, words: s.parts.join(' ') })),
  { title: 'Our work', text: 'Live projects and concept demos. All of them open in your browser.', href: '/work', words: 'work portfolio projects examples demo show clients' },
  { title: 'Book a call', text: 'Thirty minutes, at a time you pick. Times show in your own time zone.', href: '/contact#call', words: 'call meeting talk schedule' },
  { title: 'Call Shruti', text: 'Speak with our virtual assistant in English or Hindi. She can book a call, take a message and check your website.', href: '/call', words: 'shruti ai voice speak hindi phone robot assistant' },
  { title: 'Plan your project', text: 'Tap the parts you need and send the plan to us.', href: '/#planner', words: 'plan estimate start begin scope quote' },
  { title: 'Free website check', text: 'Type the address of your website and see what holds it back.', href: '/check', words: 'seo speed slow google audit test mobile fix old redesign' },
  { title: 'Your name in 3D', text: 'Type a word and the blocks spell it. You can save the picture.', href: '/play', words: 'play fun game logo write download' },
  { title: 'Careers', text: 'Send us something you built. We keep good work on file.', href: '/careers', words: 'job career hiring internship' },
  { title: 'Technologies', text: 'The tools we use, and the projects where we used them.', href: '/technologies', words: 'react next python tech stack tools' },
  { title: 'Privacy policy', text: 'What this website stores, why and for how long.', href: '/privacy', words: 'privacy cookies data delete' },
];
