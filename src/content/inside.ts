import type { LaptopItem } from '@/three/laptop';

export type Inside = { title: string; text: string; items: (LaptopItem & { name: string; line: string })[] };
const at = (n: string) => `/work/inside/${n}.webp`;
/** Screens from inside a project, shown on the 3D laptop. The numbers are the parts that float out, measured in the 1600 x 1000 pictures. */
export const INSIDE: Record<string, Inside> = {
  oasis: { title: 'A complete *system* for one institute', text: 'Oasis is a coaching institute in Patna. We built its website and the software behind it.', items: [
    { name: 'Student', line: 'Takes tests with negative marking, joins live classes, keeps a daily streak and asks doubts with a photo.', image: '/work/oasis/student.webp', cuts: [[355, 336, 290, 136, -.62, .16, .75, 1.35], [357, 499, 384, 186, -.5, -.3, .95, 1.25], [1276, 336, 290, 136, .3, .12, .8, 1.4]] },
    { name: 'Parent', line: 'Sees attendance, test scores and fees at a glance, pays online and chats with teachers.', image: '/work/oasis/parent.webp', cuts: [[321, 367, 402, 145, -.58, -.4, .85, 1.25], [1163, 538, 403, 416, .28, -.06, .85, 1.12], [742, 367, 402, 145, -.12, -.62, .65, 1.15]] },
    { name: 'Teacher', line: 'Runs the timetable, takes attendance by QR code, enters marks and builds tests from a question bank.', image: '/work/oasis/teacher.webp', cuts: [[1397, 291, 146, 160, .36, .1, .85, 1.7], [379, 291, 143, 124, -.62, .1, .8, 1.7], [720, 556, 142, 124, -.06, -.22, .7, 1.6]] },
    { name: 'Admin', line: 'Collects fees, follows up on enquiries, approves admissions and tracks salaries and expenses.', image: '/work/oasis/admin.webp', cuts: [[602, 522, 228, 148, -.72, -.12, .9, 1.55], [1159, 315, 379, 154, .3, .26, .8, 1.25], [1093, 522, 228, 148, .5, -.26, .95, 1.5]] },
  ] },
  mindmend: { title: 'Care in *one* calm place', text: 'The public website explains the help on offer. The patient area holds the sessions, the mood log and the chat.', items: [
    { name: 'Services', line: 'Counselling, mood tracking, a resource library, a forum and crisis support, each one tap away.', image: at('mindmend-1'), cuts: [[130, 380, 423, 366, -.5, .05, .8, 1.1], [1047, 380, 423, 366, .4, .05, .8, 1.1]] },
    { name: 'Patient area', line: 'The next appointment, a button to join the video call and a mood log for today.', image: at('mindmend-2'), cuts: [[402, 580, 352, 310, -.6, -.12, .9, 1.15], [1182, 132, 382, 300, .3, .16, .8, 1.1]] },
  ] },
  hrms: { title: 'The whole team at a *glance*', text: 'Who is in, who is away and what changed today, without opening a spreadsheet.', items: [
    { name: 'Overview', line: 'Staff count, attendance for today and the latest activity on one screen.', image: at('hrms-1'), cuts: [[356, 272, 378, 267, -.62, .12, .8, 1.15], [770, 272, 378, 267, -.02, .24, .9, 1.1], [1186, 587, 378, 400, .3, -.1, .85, 1.08]] },
    { name: 'Employees', line: 'Search by name or ID, filter by department and export the list as a PDF.', image: at('hrms-2'), cuts: [[1333, 164, 204, 66, .28, .16, .9, 1.7]] },
  ] },
  labour: { title: 'Workers, contractors and *jobs*', text: 'One control room for a platform that connects daily workers with contractors.', items: [
    { name: 'Overview', line: 'Users, open jobs, active deals and the skills that are in demand.', image: at('labour-1'), cuts: [[366, 242, 272, 270, -.66, .1, .85, 1.25], [976, 242, 272, 270, .02, .26, .8, 1.15], [1284, 242, 272, 270, .34, .06, .9, 1.25]] },
    { name: 'Workers', line: 'Every worker with skill, verification status and rating. Search by name, skill or phone.', image: at('labour-2'), cuts: [[1421, 122, 136, 56, .2, .2, .9, 1.8], [378, 277, 220, 62, -.6, .06, .85, 1.7]] },
  ] },
  cybervigil: { title: 'See the open *doors* first', text: 'Give it an address you are allowed to test. It lists open ports, rates the risk and writes a report.', items: [
    { name: 'Scan log', line: 'Every past scan with its risk level, ready to open again.', image: at('cybervigil-1'), cuts: [[46, 590, 226, 197, -.44, .05, .9, 1.45], [297, 590, 226, 197, -.3, -.3, .8, 1.35]] },
    { name: 'One report', line: 'Open ports, a risk score, suggested fixes and an assistant that explains them.', image: at('cybervigil-2'), cuts: [[596, 402, 290, 175, -.62, .2, .85, 1.3], [1129, 544, 428, 412, .32, -.06, .95, 1.08]] },
  ] },
  findash: { title: 'Every rupee in *plain* view', text: 'A money dashboard that answers three questions: what came in, what went out and what is left.', items: [
    { name: 'Dashboard', line: 'Balance, income and spending, with charts below.', image: at('findash-1'), cuts: [[372, 210, 368, 174, -.6, .14, .85, 1.25], [777, 210, 368, 174, -.02, .3, .8, 1.1], [1180, 210, 368, 174, .32, .1, .9, 1.25]] },
    { name: 'History', line: 'All transactions with search, sorting and a filter by type.', image: at('findash-2'), cuts: [] },
  ] },
};
/** Projects whose pictures show sample names and numbers */
export const SAMPLE = new Set([...Object.keys(INSIDE), 'jalconnect']);
