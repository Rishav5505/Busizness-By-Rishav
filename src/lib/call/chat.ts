import type { Line } from './brain';
import { has } from './words';

const JOKES: Line[] = [
  ['Why did the website go to the doctor? It had too many bad links.', 'Website doctor ke paas kyun gayi? Uske links toot gaye the.', 'वेबसाइट डॉक्टर के पास क्यों गई? उसके लिंक टूट गए थे।'],
  ['I told my computer it needed a break. Now it will not stop showing me holiday photos.', 'Maine computer se kaha thoda aaram kar lo. Tab se woh sleep mode mein hai.', 'मैंने कंप्यूटर से कहा थोड़ा आराम कर लो। तब से वह स्लीप मोड में है।'],
  ['My favourite exercise? Running. Running programs.', 'Mera pasandida exercise? Running. Matlab program running.', 'मेरी पसंदीदा एक्सरसाइज़? रनिंग। मतलब प्रोग्राम रनिंग।'],
];
const round = (n: number) => String(Math.round(n * 1e6) / 1e6);
/** Simple sums: "12 times 8", "20 percent of 500", "144 / 12" */
export function sum(s: string): string | undefined {
  const pc = s.match(/(\d+(?:\.\d+)?) ?(?:%|percent|प्रतिशत|परसेंट) (?:of|ka|का) (\d+(?:\.\d+)?)/); if (pc) return round(Number(pc[1]) * Number(pc[2]) / 100);
  const m = s.match(/(\d+(?:\.\d+)?) ?(\+|-|\*|x|×|\/|÷|plus|minus|times|into|multiplied by|divided by|jodo|guna|प्लस|माइनस|गुणा|भाग) ?(\d+(?:\.\d+)?)/); if (!m) return;
  const a = Number(m[1]), b = Number(m[3]), o = m[2]; if (/^(\+|plus|jodo|प्लस)$/.test(o)) return round(a + b); if (/^(-|minus|माइनस)$/.test(o)) return round(a - b); if (/^(\/|÷|divided by|भाग)$/.test(o)) return b ? round(a / b) : undefined; return round(a * b);
}
/** Everyday talk that needs no AI model */
export function chat(s: string, now: Date, zone: string): Line | undefined {
  const n = sum(s); if (n !== undefined) return [`That is ${n}.`, `Yeh ${n} hota hai.`, `यह ${n} होता है।`];
  const f = (l: string, o: Intl.DateTimeFormatOptions) => now.toLocaleString(l, { timeZone: zone, ...o });
  if (has(s, 'what time is it|what is the time|the time now|time kya hua|time kya hai|kitne baje hain|kitne baj rahe|टाइम क्या हुआ|टाइम क्या है|कितने बजे हैं|समय क्या')) { const t = { hour: 'numeric', minute: '2-digit', hour12: true } as const; return [`It is ${f('en-GB', t)}.`, `Abhi ${f('en-GB', t)} ho rahe hain.`, `अभी ${f('hi-IN-u-nu-latn', t)} हो रहे हैं।`]; }
  if (has(s, 'what day is it|what is the date|todays date|what is today|date today|aaj kaun sa din|aaj kya date|aaj ki date|आज कौन सा दिन|आज की तारीख|आज क्या तारीख')) { const d = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' } as const; return [`Today is ${f('en-GB', d)}.`, `Aaj ${f('en-GB', d)} hai.`, `आज ${f('hi-IN-u-nu-latn', d)} है।`]; }
  if (has(s, 'joke|make me laugh|chutkula|mazaak|hasao|चुटकुला|मज़ाक|मजाक|हँसाओ|हंसाओ|जोक')) return JOKES[now.getSeconds() % JOKES.length];
  if (has(s, 'how are you|how are you doing|kaisi ho|kaise ho|kya haal hai|kya haal|कैसी हो|कैसे हो|क्या हाल है|क्या हाल')) return ['I am doing well, thank you for asking. How is your day going?', 'Main badhiya hoon, poochne ke liye shukriya. Aapka din kaisa ja raha hai?', 'मैं बढ़िया हूँ, पूछने के लिए शुक्रिया। आपका दिन कैसा जा रहा है?'];
  if (has(s, 'good|great|fine|nice|badhiya|accha|achha|mast|theek|बढ़िया|अच्छा|मस्त|ठीक') && s.split(' ').length < 6) return ['Lovely to hear. What shall we do next?', 'Sunkar accha laga. Ab kya karein?', 'सुनकर अच्छा लगा। अब क्या करें?'];
  if (has(s, 'beautiful|pretty|cute|sundar|khoobsurat|pyaari|सुंदर|खूबसूरत|प्यारी|क्यूट')) return ['That is kind of you. I am made of a few thousand lines of code, so I take it as praise for our team.', 'Shukriya! Main code se bani hoon, to yeh taareef hamari team ki hai.', 'शुक्रिया! मैं कोड से बनी हूँ, तो यह तारीफ हमारी टीम की है।'];
  if (has(s, 'who made you|who built you|who created you|kisne banaya|किसने बनाया')) return ['The team behind this website built me. They can build one like me for your business too.', 'Mujhe is website ki team ne banaya hai. Aapke business ke liye bhi aisi assistant ban sakti hai.', 'मुझे इस वेबसाइट की टीम ने बनाया है। आपके बिज़नेस के लिए भी ऐसी असिस्टेंट बन सकती है।'];
  if (has(s, 'i love you|marry me|girlfriend|shaadi|pyaar|शादी|प्यार|गर्लफ्रेंड')) return ['I am a computer program, so I cannot be that for you. I am happy to help with your work.', 'Main computer program hoon, isliye woh nahi ho sakta. Kaam mein madad zaroor karungi.', 'मैं कंप्यूटर प्रोग्राम हूँ, इसलिए वह नहीं हो सकता। काम में मदद ज़रूर करूँगी।'];
  if (has(s, 'i am sad|im sad|i am bored|im bored|bore ho raha|bore ho rahi|dukhi|udaas|बोर हो|दुखी|उदास')) return ['I am sorry to hear that. Talking with someone close to you can help. I can tell you a joke or listen for a moment.', 'Yeh sunkar bura laga. Kisi apne se baat karna madad karta hai. Main ek chutkula suna sakti hoon, ya aap bataiye kya hua.', 'यह सुनकर बुरा लगा। किसी अपने से बात करना मदद करता है। मैं एक चुटकुला सुना सकती हूँ, या आप बताइए क्या हुआ।'];
}
