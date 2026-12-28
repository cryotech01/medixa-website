/** Dates as people in India read them, always in Indian time, whatever the device is set to. */
const dateTime = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'Asia/Kolkata',
});
const date = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'Asia/Kolkata',
});

export const formatDateTime = (iso: string) => dateTime.format(new Date(iso));
export const formatDate = (iso: string) => date.format(new Date(iso));

const DAY = 24 * 60 * 60 * 1000;
const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' });

/** The day in India some days after a moment, as a date box holds it: 2027-01-04. */
export const dayAfter = (moment: number, days: number) => day.format(moment + days * DAY);
/** How many days after a moment a day of a date box is, counted by the calendar in India. NaN when it is empty. */
export const daysUntil = (dateBox: string, moment: number) =>
  (Date.parse(dateBox) - Date.parse(dayAfter(moment, 0))) / DAY;
