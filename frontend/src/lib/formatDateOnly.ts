export function formatDateOnly(
  value: string,
  options: Intl.DateTimeFormatOptions
) {
  const datePart = value?.trim().slice(0, 10);
  const match = datePart?.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);

  if (!match) {
    return "Date to be confirmed";
  }

  const [, year, month, day] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  if (
    date.getFullYear() !== Number(year) ||
    date.getMonth() !== Number(month) - 1 ||
    date.getDate() !== Number(day)
  ) {
    return "Date to be confirmed";
  }

  return new Intl.DateTimeFormat("en-PK", options).format(date);
}
