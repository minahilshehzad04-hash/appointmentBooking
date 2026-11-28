export function formatAppointmentDate(date?: string) {
  if (!date) return "Not available";

  return new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString("en-PK", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function formatAppointmentTime(time?: string) {
  return time ? time.slice(0, 5) : "Not available";
}
