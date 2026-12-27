/** A cell that starts like a formula gets a quote mark in front, so a spreadsheet never runs text that a visitor typed */
const cell = (s: string) => `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
export const csv = (rows: string[][]) => '\ufeff' + rows.map(r => r.map(cell).join(',')).join('\r\n');
