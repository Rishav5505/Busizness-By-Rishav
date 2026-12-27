/** Prints every fixed line with its file name, for record.py */
import { seedProjects } from '../../src/db/seed';
import { voiceId } from '../../src/lib/call/recorded';
import { fixedLines } from '../../src/lib/call/script';

console.log(JSON.stringify(fixedLines(seedProjects).map(l => ({ ...l, id: voiceId(l.lang, l.text) }))));
