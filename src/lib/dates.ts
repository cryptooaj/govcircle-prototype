const date = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' });

const month = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });

/** Always UTC, so the server and every browser print the same text. */
export const formatDate = (iso: string) => date.format(new Date(iso));

export const formatDateTime = (iso: string) => `${formatDate(iso)}, ${time.format(new Date(iso))} UTC`;

export const formatMonth = (iso: string) => month.format(new Date(iso));
