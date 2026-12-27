import { search } from '@/lib/ask';
import { JOIN, type Card, type Draft, type Lang, type Reply, type Turn, type World } from './types';
import { chat } from './chat';
import { clean, findDay, findEmail, findName, findTime, findUrl, has, localDay, matchSlots } from './words';

/** Her name. The Hindi greeting below spells it in Devanagari. */
export const AI_NAME = 'Shruti';
/** English, Hindi in Roman letters, Hindi in Devanagari. The fourth part is what she says in English when that differs from the text on the screen.
 * Spoken lines stay free of names, dates and numbers where possible, because those lines are recorded in a natural voice (npm run voice). */
export type Line = readonly [en: string, roman: string, hindi: string, spoken?: string];
export const tell = (l: Line, lang: Lang) => ({ say: lang === 'hi' ? l[1] : l[0], speak: lang === 'hi' ? l[2] : l[3] ?? l[0], lang });
const YES = 'yes|yeah|yep|sure|correct|confirm|ok|okay|send it|go ahead|book it|do it|haan|han|haan ji|ha|ji|ji haan|theek hai|thik hai|sahi hai|kar do|bhej do|हाँ|हां|जी|जी हाँ|जी हां|ठीक है|सही है|कर दो|भेज दो|कन्फर्म|ओके|यस';
const NO = 'no|nope|wrong|change|nahi|nahin|nhi|galat|badlo|नहीं|नही|गलत|बदलो|बदलना|नो', STOP = 'cancel|stop|leave it|never mind|forget it|rehne do|chhodo|cancel karo|रहने दो|छोड़ो|कैंसिल|रद्द';
const BYE = 'bye|goodbye|good bye|hang up|end call|end the call|thats all|bas itna hi|phone rakho|call kaato|alvida|बाय|अलविदा|बस इतना ही|कॉल काटो|फोन रखो';
const BOOK = 'book|booking|appointment|meeting|schedule|call back|callback|speak to a person|talk to a person|talk to someone|call me|mujhe call karo|मुझे कॉल करो|मुझे फोन करो|human|insaan|baat karni hai|baat karwao|baat karao|बुक|बुकिंग|मीटिंग|अपॉइंटमेंट|इंसान|बात करनी है|बात करवाओ|बात कराओ|कॉल बैक';
const MESSAGE = 'message|leave a message|quote|quotation|enquiry|inquiry|i need|i want|build me|make me|build a|chahiye|banwana|banwani|banana hai|bana do|bana sakte|message chhodna|मैसेज|संदेश|चाहिए|बनवाना|बनवानी|बनाना है|बना दो|पूछताछ|कोटेशन';
const CHECK = 'check my website|check my site|website check|check a website|test my website|audit|website slow|slow website|check karo|jaanch|janch|वेबसाइट चेक|चेक करो|जांच|जाँच|साइट चेक';
const WORK = 'work|projects|project|portfolio|examples|example|samples|demo|demos|show me|kaam|dikhao|dikha do|काम|प्रोजेक्ट|प्रोजेक्ट्स|दिखाओ|दिखा दो|डेमो|पोर्टफोलियो|उदाहरण';
const TOPICS: [string, string][] = [['school institute coaching education student', 'school|coaching|institute|education|students|tuition|स्कूल|कोचिंग|इंस्टीट्यूट|पढ़ाई'], ['plant nursery', 'plant|plants|nursery|paudha|paudhe|पौधा|पौधे|नर्सरी|प्लांट'], ['therapy wellness clinic dental health', 'therapy|therapist|mental|doctor|clinic|hospital|dental|health|physio|physiotherapy|थेरेपी|डॉक्टर|क्लिनिक|हॉस्पिटल|अस्पताल'], ['travel trips bike rental', 'travel|trip|tour|bike|rental|ट्रैवल|यात्रा|टूर|बाइक'], ['shop store grocery clothing furniture', 'shop|store|ecommerce|grocery|clothes|clothing|furniture|dukaan|dukan|kapde|दुकान|स्टोर|शॉप|कपड़े|किराना|फर्नीचर'], ['restaurant food', 'restaurant|food|cafe|khana|रेस्टोरेंट|खाना|कैफे'], ['property homes', 'property|real estate|flat|plot|makaan|प्रॉपर्टी|फ्लैट|मकान'], ['staff attendance employees hiring workers', 'hr|staff|attendance|employee|employees|hajri|स्टाफ|हाजिरी|कर्मचारी'], ['finance money', 'finance|accounts|money|hisaab|हिसाब|फाइनेंस'], ['water delivery', 'water|delivery|paani|पानी|डिलीवरी'], ['security scanner', 'security|cyber|scanner|सिक्योरिटी|साइबर']];
/* Common questions with answers in Hindi. They say the same as the questions on the home page. */
const KNOWN: [words: string, line: Line, href: string, offer?: Draft['offer']][] = [
  ['price|cost|how much|charge|charges|rate|rates|fees|budget|kitna paisa|kitne paise|kitna lagega|kitne ka|kitne me|paisa|daam|कीमत|कितना पैसा|कितने पैसे|पैसा|पैसे|दाम|कितना लगेगा|कितने का|कितने में|रेट|खर्चा|खर्च|फीस', ['It depends on what you need, so we price after the first call. You get a fixed price in writing before any work starts. Shall I book that call?', 'Yeh aapke kaam par nirbhar hai, isliye daam pehli call ke baad batate hain. Kaam shuru hone se pehle fixed daam likhit mein milta hai. Kya main call book kar doon?', 'यह आपके काम पर निर्भर है, इसलिए दाम पहली कॉल के बाद बताते हैं। काम शुरू होने से पहले फिक्स दाम लिखित में मिलता है। क्या मैं कॉल बुक कर दूँ?'], '/contact#call'],
  ['how long|how many days|how many weeks|time lagega|kitna time|kitne din|kab tak|timeline|deadline|कितना टाइम|कितना समय|कितने दिन|कब तक|समय लगेगा', ['A company website usually takes a few weeks and a custom system a few months. Your proposal has a date for each stage.', 'Company website mein aam taur par kuch hafte lagte hain, aur bade system mein kuch mahine. Har stage ki date aapko pehle se milti hai.', 'कंपनी वेबसाइट में आम तौर पर कुछ हफ्ते लगते हैं, और बड़े सिस्टम में कुछ महीने। हर स्टेज की तारीख आपको पहले से मिलती है।'], '/contact'],
  ['who owns|own the code|ownership|code kiska|code milega|कोड किसका|कोड मिलेगा', ['You own the code and the data once the final invoice is paid. Hosting and domain are in your accounts.', 'Aakhri bill dene ke baad code aur data aapka hota hai. Hosting aur domain bhi aapke account mein rehte hain.', 'आखिरी बिल देने के बाद कोड और डेटा आपका होता है। होस्टिंग और डोमेन भी आपके अकाउंट में रहते हैं।'], '/contact'],
  ['what do you do|what can you do|what do you make|which services|services|kya karte ho|kya karte hain|kya kaam karte|kya kya|kya banate|क्या करते हो|क्या करते हैं|क्या काम करते|क्या क्या|क्या बनाते|सर्विस|सर्विसेज', ['We make websites, online shops, mobile apps, business software and assistants like me. What do you need?', 'Hum website, online dukaan, mobile app, business software aur mere jaisi assistant banate hain. Aapko kya chahiye?', 'हम वेबसाइट, ऑनलाइन दुकान, मोबाइल ऐप, बिज़नेस सॉफ्टवेयर और मेरे जैसी असिस्टेंट बनाते हैं। आपको क्या चाहिए?'], '/services'],
  ['job|jobs|vacancy|internship|naukri|hiring|जॉब|नौकरी|इंटर्नशिप|भर्ती', ['Please look at our careers page. Any open role is listed there.', 'Hamara careers page dekhiye. Jo bhi jagah khuli hogi, wahan likhi hogi.', 'हमारा करियर पेज देखिए। जो भी जगह खुली होगी, वहाँ लिखी होगी।'], '/careers'],
  ['phone number|your number|mobile number|contact number|whatsapp|contact|number do|number dijiye|फोन नंबर|मोबाइल नंबर|नंबर दो|नंबर दीजिए|नंबर क्या है|व्हाट्सएप|व्हाट्सऐप|संपर्क|कांटेक्ट', ['All the ways to reach us are on the contact page. I can also book a call for you right now. Shall I?', 'Humse baat karne ke saare tareeke contact page par hain. Main abhi call bhi book kar sakti hoon. Kar doon?', 'हमसे बात करने के सारे तरीके कॉन्टैक्ट पेज पर हैं। मैं अभी कॉल भी बुक कर सकती हूँ। कर दूँ?'], '/contact', 'book'],
  ['where are you|where are you from|your office|office address|located|location|kahan se ho|kahan ho|office kahan|कहां से हो|कहाँ से हो|कहां हो|कहाँ हो|ऑफिस कहां|ऑफिस कहाँ|ऑफिस|लोकेशन|पता क्या', ['We work from India, and we meet our clients on calls. Shall I book one?', 'Hum India se kaam karte hain aur clients se call par milte hain. Ek call book kar doon?', 'हम इंडिया से काम करते हैं और क्लाइंट से कॉल पर मिलते हैं। एक कॉल बुक कर दूँ?'], '/contact#call', 'book'],
  ['hosting|domain|server|होस्टिंग|डोमेन|डोमेन का|सर्वर', ['We help you set up the hosting and the domain. Both stay in your own accounts, so they belong to you.', 'Hosting aur domain lagane mein hum madad karte hain. Dono aapke apne account mein rehte hain, yaani aapke hi hote hain.', 'होस्टिंग और डोमेन लगाने में हम मदद करते हैं। दोनों आपके अपने अकाउंट में रहते हैं, यानी आपके ही होते हैं।'], '/services#cloud'],
  ['advance|payment|pay|instalment|installment|emi|upi|एडवांस|पेमेंट|भुगतान|किस्त|किश्त|यूपीआई', ['The price and the payment steps are agreed in writing before any work starts. Shall I book a call to talk about it?', 'Daam aur payment ke steps kaam shuru hone se pehle likhit mein tay hote hain. Iske liye call book kar doon?', 'दाम और पेमेंट के स्टेप काम शुरू होने से पहले लिखित में तय होते हैं। इसके लिए कॉल बुक कर दूँ?'], '/contact#call', 'book'],
  ['google par|google pe|on google|google ranking|rank|do you do seo|गूगल पर|गूगल पे|रैंक|रैंकिंग', ['We set up every website so that Google can read it well. Nobody can promise the first place. If you have a website, I can check it for you. Shall I?', 'Hum har website aise banate hain ki Google use theek se padh sake. Pehle number ka vaada koi nahi kar sakta. Agar aapki website hai to main use check kar sakti hoon. Karoon?', 'हम हर वेबसाइट ऐसे बनाते हैं कि गूगल उसे ठीक से पढ़ सके। पहले नंबर का वादा कोई नहीं कर सकता। अगर आपकी वेबसाइट है तो मैं उसे चेक कर सकती हूँ। करूँ?'], '/check', 'check'],
  ['rishav|rishabh|the owner|your owner|your boss|maalik|malik|रिषव|रिशव|ऋषभ|ऋषव|रिषभ|मालिक|बॉस', ['Rishav is the person behind this website. He plans and builds the work. Shall I book a call with him?', 'Rishav is website ke peeche hain. Woh kaam plan karte hain aur banate hain. Unke saath call book kar doon?', 'ऋषव इस वेबसाइट के पीछे हैं। वह काम प्लान करते हैं और बनाते हैं। उनके साथ कॉल बुक कर दूँ?'], '/about', 'book'],
];
const EMPTY: Draft = {};
const say = (l: Line, lang: Lang, draft: Draft, more: Partial<Reply> = {}): Reply => ({ ...tell(l, lang), draft, ...more });

export const HELLO = (brand: string): Line => [`Hello, I am ${AI_NAME} from ${brand}. I can book a call, take a message, check your website or show our work. We can also just talk. How can I help you today?`, `Namaste, main ${AI_NAME} hoon, ${brand} se. Main call book kar sakti hoon, message le sakti hoon, aapki website check kar sakti hoon ya hamara kaam dikha sakti hoon. Bataiye, main aapki kya madad kar sakti hoon?`, 'नमस्ते, मैं श्रुति हूँ। बताइए, मैं आपकी क्या मदद कर सकती हूँ?', 'Hello, this is Shruti. How can I help you today?'];

const when = (iso: string, zone: string, lang: Lang) => new Date(iso).toLocaleString(lang === 'hi' ? 'hi-IN-u-nu-latn' : 'en-GB', { timeZone: zone, weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', hour12: true });
const slotsOn = (w: World, day: string, zone: string) => w.days.flatMap(d => d.slots).filter(s => localDay(s, zone) === day);
const spread = (s: string[], n = 6) => s.length <= n ? s : Array.from({ length: n }, (_, i) => s[Math.floor(i * (s.length - 1) / (n - 1))]);

/** Asks for the next missing thing, or reads everything back before anything is sent */
export function ask(d: Draft, lang: Lang, w: World, zone: string, lead?: Line): Reply {
  const go = (want: Draft['want'], l: Line, more?: Partial<Reply>) => say(lead ? [`${lead[0]} ${l[0]}`, `${lead[1]} ${l[1]}`, `${lead[2]}${JOIN}${l[2]}`, `${lead[3] ?? lead[0]}${JOIN}${l[3] ?? l[0]}`] : l, lang, { ...d, want }, more);
  if (d.task === 'check') return d.url ? say(['I am opening it now. Give me a few seconds.', 'Main abhi khol rahi hoon. Kuch second dijiye.', 'मैं अभी खोल रही हूँ। कुछ सेकंड दीजिए।'], lang, { task: 'check', url: d.url }, { run: 'check' }) : go('url', ['What is the address of the website? You can say it or type it.', 'Website ka address kya hai? Bol dijiye ya type kar dijiye.', 'वेबसाइट का एड्रेस क्या है? बोल दीजिए या टाइप कर दीजिए।']);
  if (d.task === 'book' && !d.startsAt) {
    const all = w.days.flatMap(x => x.slots); if (!all.length) return ask({ ...d, task: 'message' }, lang, w, zone, ['No call time is free at the moment, but I can take a message.', 'Abhi koi time khaali nahi hai, par main message le sakti hoon.', 'अभी कोई टाइम खाली नहीं है, पर मैं मैसेज ले सकती हूँ।']);
    const day = d.day ? slotsOn(w, d.day, zone) : [], slots = spread(day.length ? day : all.slice(0, 12)), first = when(slots[0], zone, lang);
    return go('time', day.length ? ['What time suits you? These are free.', 'Kaunsa time theek rahega? Yeh time khaali hain.', 'कौन सा टाइम ठीक रहेगा? ये टाइम खाली हैं।'] : [`Which day and time suit you? The next free time is ${first}.`, `Kaunsa din aur time theek rahega? Agla khaali time screen par hai.`, 'कौन सा दिन और टाइम ठीक रहेगा? खाली टाइम स्क्रीन पर हैं।', 'Which day and time suit you? The free times are on your screen.'], { card: { kind: 'slots', slots } });
  }
  if (d.task === 'message' && !d.message) return go('message', ['What should I pass on? Tell me what you need in a sentence or two.', 'Main kya message doon? Ek do line mein batayein ki aapko kya chahiye.', 'मैं क्या मैसेज दूँ? एक दो लाइन में बताएं कि आपको क्या चाहिए।']);
  if (!d.name) return go('name', ['What is your name?', 'Aapka naam kya hai?', 'आपका नाम क्या है?']);
  if (!d.email) return go('email', ['Please type your email address on the screen, so that it is correct.', 'Apna email screen par type kar dijiye, taaki galti na ho.', 'अपना ईमेल स्क्रीन पर टाइप कर दीजिए, ताकि गलती न हो।']);
  return go('confirm', d.task === 'book' ? [`${d.name}, a thirty minute call on ${when(d.startsAt!, zone, 'en')}. Is that right?`, `${d.name}, aadhe ghante ki call. Din aur time screen par dekh lijiye. Kya yeh sahi hai?`, 'आधे घंटे की कॉल है। नाम और टाइम स्क्रीन पर देख लीजिए। क्या यह सही है?', 'It is a thirty minute call. Please check the name and the time on your screen. Is that right?']
    : [`${d.name}, please look at your message on the screen. Shall I send it?`, `${d.name}, apna message screen par dekh lijiye. Kya main bhej doon?`, 'अपना मैसेज स्क्रीन पर देख लीजिए। क्या मैं भेज दूँ?', 'Please look at your message on the screen. Shall I send it?']);
}

/** Works without any AI key. It understands the jobs above, in English, Hindi and Hinglish. */
export function answer({ text, lang, draft: d, zone }: Turn, w: World): Reply {
  const s = clean(text), sorry = (l?: Line) => ask(d, lang, w, zone, l ?? ['Sorry, I did not catch that.', 'Maaf kijiye, samajh nahi aaya.', 'माफ़ कीजिए, समझ नहीं आया।']);
  if (has(s, BYE)) return say(['Thank you for calling. Goodbye.', 'Call karne ke liye dhanyavaad. Namaste.', 'कॉल करने के लिए धन्यवाद। नमस्ते।'], lang, EMPTY, { end: true });
  if (has(s, 'speak hindi|in hindi|hindi me|hindi mein|hindi|हिंदी|हिन्दी') && lang === 'en') return d.task ? ask(d, 'hi', w, zone) : say(['', 'Theek hai, ab Hindi mein baat karte hain. Aapko kya chahiye?', 'ठीक है, अब हिंदी में बात करते हैं। आपको क्या चाहिए?'], 'hi', d);
  if (has(s, 'speak english|in english|english|english me|english mein|अंग्रेजी|अंग्रेज़ी|इंग्लिश') && lang === 'hi') return d.task ? ask(d, 'en', w, zone) : say(['Sure, let us speak English. What do you need?', '', ''], 'en', d);
  if (d.task && has(s, STOP)) return say(['All right, I have dropped it. Anything else?', 'Theek hai, maine rok diya. Aur kuch?', 'ठीक है, मैंने रोक दिया। और कुछ?'], lang, { name: d.name, email: d.email });

  if (d.task && d.want) {
    if (d.want === 'confirm') {
      const t = d.task === 'book' ? pick(text, d, w, zone) : {}; if (t.startsAt || t.day) return ask({ ...d, startsAt: undefined, ...t }, lang, w, zone);
      if (has(s, NO)) return ask({ task: d.task }, lang, w, zone, ['No problem, let us change it.', 'Koi baat nahi, badal dete hain.', 'कोई बात नहीं, बदल देते हैं।']);
      if (has(s, YES)) return say(['One moment.', 'Ek second.', 'एक सेकंड।'], lang, d, { run: 'send' });
      return sorry(['Please say yes or no.', 'Haan ya nahi boliye.', 'हाँ या नहीं बोलिए।']);
    }
    if (d.want === 'time' && d.startsAt && w.days.some(x => x.slots.includes(d.startsAt!))) return ask(d, lang, w, zone); // tapped on the screen
    if (d.want === 'time') { const t = pick(text, d, w, zone); if (t.startsAt) return ask({ ...d, ...t }, lang, w, zone); if (t.day) return ask({ ...d, day: t.day }, lang, w, zone, slotsOn(w, t.day, zone).length ? undefined : ['We have no free time on that day.', 'Us din koi time khaali nahi hai.', 'उस दिन कोई टाइम खाली नहीं है।']); if (t.near) return { ...ask(d, lang, w, zone, ['That exact time is not free.', 'Woh time khaali nahi hai.', 'वह टाइम खाली नहीं है।']), card: { kind: 'slots', slots: spread(t.near) } }; return sorry(); }
    if (d.want === 'name') { const name = findName(text); return name ? ask({ ...d, name }, lang, w, zone) : sorry(); }
    if (d.want === 'email') { const email = findEmail(text); return email ? ask({ ...d, email }, lang, w, zone) : sorry(['I need the email address to reply to you.', 'Jawab dene ke liye email chahiye.', 'जवाब देने के लिए ईमेल चाहिए।']); }
    if (d.want === 'url') { const url = findUrl(text); return url ? ask({ ...d, url }, lang, w, zone) : sorry(); }
    if (d.want === 'message') return text.trim().length >= 10 ? ask({ ...d, message: text.trim().slice(0, 1500) }, lang, w, zone) : sorry(['Please tell me a little more.', 'Thoda aur batayein.', 'कृपया थोड़ा और बताइए।']);
  }

  const url = findUrl(text), keep: Draft = { name: d.name, email: d.email };
  if (d.offer && s.split(' ').length < 5) { if (has(s, NO)) return say(['No problem. What else is on your mind?', 'Koi baat nahi. Aur bataiye?', 'कोई बात नहीं। और बताइए?'], lang, keep); if (has(s, YES)) return ask({ ...keep, task: d.offer }, lang, w, zone); }
  if (has(s, CHECK) || (url && !findEmail(text))) return ask({ ...keep, task: 'check', url }, lang, w, zone);
  if (has(s, 'are you human|are you a human|are you real|are you a robot|robot ho|insaan ho|इंसान हो|रोबोट हो|रोबोट')) return say(['I am a computer program. If you prefer a person, I can book a call for you.', 'Main computer program hoon. Agar insaan se baat karni ho to main call book kar sakti hoon.', 'मैं कंप्यूटर प्रोग्राम हूँ। अगर इंसान से बात करनी हो तो मैं कॉल बुक कर सकती हूँ।'], lang, { ...keep, offer: 'book' });
  if (has(s, 'your name|who are you|tumhara naam|aapka naam|tera naam|kaun ho|आपका नाम|तुम्हारा नाम|कौन हो')) return say(HELLO(w.brand), lang, keep);
  /* A longer request, such as a shop with WhatsApp and payment, is a message for the team and not a question about payment */
  const job = has(s, BOOK) || (has(s, MESSAGE) && s.split(' ').length > 4), known = KNOWN.find((k, i) => (i < 3 || !job) && has(s, k[0])); if (known) return say(known[1], lang, known === KNOWN[0] || known[3] ? { ...keep, offer: known[3] ?? 'book' } : keep, { card: { kind: 'link', title: lang === 'hi' ? 'Yahan aur padhein' : 'Read more', text: lang === 'hi' ? known[1][1] : known[1][0], href: known[2] } });
  const small = has(s, `${MESSAGE}|${BOOK}|${WORK}`) ? undefined : chat(s, w.now, zone, lang); if (small) return say(small, lang, keep);
  const topic = TOPICS.find(t => has(s, t[1])), found = topic ? projectsFor(topic[0], w) : [];
  if (has(s, WORK) && !has(s, 'i need|i want|chahiye|banwana|चाहिए|बनवाना')) return show(found.length ? found : w.projects.slice(0, 4), lang, keep);
  if (has(s, BOOK)) { const t = pick(text, d, w, zone); return ask({ ...keep, task: 'book', startsAt: t.startsAt, day: t.day }, lang, w, zone); }
  if (has(s, MESSAGE)) return { ...ask({ ...keep, task: 'message', message: s.split(' ').length > 4 ? text.trim().slice(0, 1500) : undefined }, lang, w, zone, found.length ? ['We have built something like that. It is on your screen.', 'Aisa kuch hum bana chuke hain, screen par dekhiye.', 'ऐसा कुछ हम बना चुके हैं, स्क्रीन पर देखिए।'] : ['Of course, I will note it down for the team.', 'Bilkul, main team ke liye likh leti hoon.', 'बिल्कुल, मैं टीम के लिए लिख लेती हूँ।']), ...(found.length && { card: { kind: 'projects' as const, items: found.slice(0, 3) } }) };
  if (found.length) return show(found, lang, keep);
  if (has(s, 'hello|hi|hey|namaste|namaskar|नमस्ते|हेलो|हैलो|help|kya kar sakte ho|क्या कर सकते हो|मदद')) return say(HELLO(w.brand), lang, keep);
  if (has(s, 'thanks|thank you|shukriya|dhanyavaad|धन्यवाद|शुक्रिया|थैंक यू')) return say(['You are welcome. Anything else?', 'Aapka swagat hai. Aur kuch?', 'आपका स्वागत है। और कुछ?'], lang, keep);
  const [best] = asksWorld(s) ? [] : search(text, w.entries, 1);
  if (best) return say([`${best.text.split(/(?<=[.!?])\s/).slice(0, 2).join(' ')} Would you like anything else?`, 'Iska jawab screen par hai. Aur kuch?', 'इसका जवाब स्क्रीन पर है। और कुछ?'], lang, keep, { card: { kind: 'link', title: best.title, text: best.text, href: best.href }, unsure: true });
  return say(['Sorry, I do not know that one. Ask me about websites, prices, time or our work. Or shall I take a message?', 'Maaf kijiye, yeh mujhe theek se nahi pata. Aap website, daam, samay ya hamare kaam ke baare mein poochhiye. Ya main message le loon?', 'माफ़ कीजिए, यह मुझे ठीक से नहीं पता। आप वेबसाइट, दाम, समय या हमारे काम के बारे में पूछिए। या मैं मैसेज ले लूँ?'], lang, { ...keep, offer: 'message' }, { unsure: true });
}
/** Questions about the world, not about this company */
export const asksWorld = (s: string) => has(s, 'what is|what are|whats|who is|who was|who invented|where is|when was|when did|capital of|meaning of|tell me about|kya hai|kya hota hai|kaun hai|kaun tha|kahan hai|kab hua|ke baare mein|ke bare me|ke baare me|क्या है|क्या होता है|कौन है|कौन था|कौन थे|कहाँ है|कहां है|कब हुआ|के बारे में') && !has(s, 'your|you|we|this website|aap|aapka|aapki|tum|tumhara|आप|आपका|आपकी|तुम|company|कंपनी');
export const projectsFor = (words: string, w: World) => w.projects.map(p => ({ p, n: words.split(' ').filter(x => `${p.title} ${p.kind} ${p.summary}`.toLowerCase().includes(x)).length })).filter(x => x.n).sort((a, b) => b.n - a.n).slice(0, 4).map(x => x.p);
const show = (items: World['projects'], lang: Lang, d: Draft) => say([`Here ${items.length === 1 ? 'is' : 'are'} ${items.map(p => p.title).join(', ').replace(/, ([^,]*)$/, ' and $1')}. Tap one to open it. Shall I tell you more, or book a call?`, `Yeh dekhiye: ${items.map(p => p.title).join(', ')}. Kholne ke liye tap karein. Kya main call book kar doon?`, 'यह देखिए, हमारा काम स्क्रीन पर है। खोलने के लिए टैप करें। क्या मैं कॉल बुक कर दूँ?', 'Here is some of our work. Tap one to open it. Shall I tell you more, or book a call?'], lang, { ...d, offer: 'book' }, { card: { kind: 'projects', items } satisfies Card });

/** Turns "tomorrow at 11" into a real free slot, or says which part is missing */
function pick(text: string, d: Draft, w: World, zone: string): { startsAt?: string; day?: string; near?: string[] } {
  const day = findDay(text, w.now, zone), date = /\d{1,2}(st|nd|rd|th|\s*(tarikh|तारीख|january|february|march|april|may|june|july|august|september|october|november|december))\b/gi, t = findTime(text.replace(date, ' ')), on = day ?? d.day, slots = on ? slotsOn(w, on, zone) : w.days.flatMap(x => x.slots);
  if (!t) return { day }; if (!slots.length) return { day: on };
  const hit = matchSlots(slots, t, zone); if (hit.length && t.h !== undefined && (on || hit.length === 1)) return { startsAt: hit[0], day: on };
  if (hit.length) return { near: hit, day }; return day ? { day } : { near: slots };
}

/** What the call panel says by itself */
export const PANEL = {
  lost: ['I lost the connection. Please say that again.', 'Connection toot gaya. Phir se boliye.', 'कनेक्शन टूट गया। फिर से बोलिए।'] as Line,
  booked: (when: string, note = ''): Line => [`Booked for ${when}. ${note} Anything else?`, `Call book ho gayi: ${when}. Aur kuch?`, 'कॉल बुक हो गई। दिन और टाइम स्क्रीन पर है। और कुछ?', 'Your call is booked. The day and time are on your screen. Anything else?'],
  sent: ['Sent. A person will answer you by email. Anything else?', 'Message bhej diya. Koi insaan aapko email par jawab dega. Aur kuch?', 'मैसेज भेज दिया। कोई इंसान आपको ईमेल पर जवाब देगा। और कुछ?'] as Line,
  failed: (why: string): Line => [why, why, 'यह सेव नहीं हुआ। कारण स्क्रीन पर है।', 'That did not work. The reason is on your screen.'],
  checked: (good: number, all: number, first?: { title: string; text: string }): Line => [`${good} of ${all} checks are fine.${first ? ` Start with this: ${first.title}. ${first.text}` : ' Good work.'} Shall I book a call about it?`, `${all} mein se ${good} cheezein theek hain.${first ? ` Sabse pehle yeh theek karein: ${first.title}.` : ''} Kya main iske liye call book kar doon?`, 'मैंने वेबसाइट चेक कर ली। नतीजा स्क्रीन पर है। क्या मैं इसके लिए कॉल बुक कर दूँ?', 'I have checked the website. The result is on your screen. Shall I book a call about it?'],
};
