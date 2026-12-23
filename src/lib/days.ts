/* Days as YYYY-MM-DD, and when Polish shops have to be closed. */

const DAY = 86_400_000;
export const addDays = (iso: string, n: number): string => new Date(Date.parse(iso) + n * DAY).toISOString().slice(0, 10);
export const daysBetween = (from: string, to: string): number => Math.round((Date.parse(to) - Date.parse(from)) / DAY);
const isSunday = (iso: string) => new Date(iso).getUTCDay() === 0;

/** Easter Sunday (the Gregorian calendar, Butcher's rule). */
export function easter(year: number): string {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const n = h + l - 7 * Math.floor((a + 11 * h + 22 * l) / 451) + 114;
  return `${year}-${String(Math.floor(n / 31)).padStart(2, '0')}-${String((n % 31) + 1).padStart(2, '0')}`;
}

// 24 December is a holiday since 2025
const FIXED = ['01-01', '01-06', '05-01', '05-03', '08-15', '11-01', '11-11', '12-24', '12-25', '12-26'];
function isHoliday(iso: string): boolean {
  const e = easter(+iso.slice(0, 4));
  return FIXED.includes(iso.slice(5)) || [0, 1, 49, 60].some((n) => addDays(e, n) === iso);
}

/** Sundays when shops may open, from art. 7 of the act on trading (Dz.U. 2025 poz. 301). */
function isTradingSunday(iso: string): boolean {
  const [year, month] = [+iso.slice(0, 4), iso.slice(5, 7)];
  const toEve = daysBetween(iso, `${year}-12-24`);
  return (toEve > 0 && toEve <= 21)
    || addDays(iso, 7) === easter(year)
    || (['01', '04', '06', '08'].includes(month) && addDays(iso, 7).slice(5, 7) !== month);
}

export const isClosed = (iso: string): boolean => isHoliday(iso) || (isSunday(iso) && !isTradingSunday(iso));

export type Closing =
  | { when: 'today'; opens: string }
  /** `last`: the last closed day; `sunday`: only an ordinary Sunday; `early`: today is Holy Saturday, open until 14:00 */
  | { when: 'tomorrow'; last: string; days: number; sunday: boolean; early: boolean };

/** Are the shops closed today or tomorrow? */
export function closing(today: string): Closing | undefined {
  const first = isClosed(today) ? today : addDays(today, 1);
  let open = first;
  while (isClosed(open)) open = addDays(open, 1);
  if (open === first) return undefined;
  if (first === today) return { when: 'today', opens: open };
  return { when: 'tomorrow', last: addDays(open, -1), days: daysBetween(first, open), sunday: !isHoliday(first), early: first === easter(+first.slice(0, 4)) };
}
