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

const time = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' });

/** A moment as a box for a day and a time holds it, in Indian time: 2027-01-04T18:30. */
export const momentInBox = (iso: string) => `${day.format(new Date(iso))}T${time.format(new Date(iso))}`;
/** The moment such a box holds, which is Indian time wherever the device is. */
export const momentOf = (box: string) => `${box}:00+05:30`;

/** How long after a job was closed the API takes the engineer's report, and feedback (ADR-063). */
export const REPORT_DAYS = 7;
export const FEEDBACK_DAYS = 30;
export const later = (iso: string, days: number) => new Date(Date.parse(iso) + days * DAY).toISOString();
/** Whether a time limit has not passed at a moment, such as when the API last answered. */
export const isUntil = (limit: string, moment: number) => moment <= Date.parse(limit);
