/** "2026-11-06" as "06 Nov 2026", the way dates read everywhere in the portal. */
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const fmtDay = (iso: string) => `${iso.slice(8, 10)} ${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`;
export const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;
