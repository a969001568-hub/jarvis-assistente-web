export type CalendarDate = { date?: string | undefined; dateTime?: string | undefined; timeZone?: string | undefined };
export function calendarRange(start: CalendarDate, end: CalendarDate) {
  if (start.date && end.date) {
    const display = (date: string) => date.split("-").reverse().join("/");
    const [year, month, day] = end.date.split("-").map(Number);
    if (!year || !month || !day) return "Data não informada";
    const last = new Date(Date.UTC(year, month - 1, day - 1));
    const lastDate = last.toISOString().slice(0, 10);
    return start.date === lastDate ? `${display(start.date)} · Dia inteiro` : `${display(start.date)} — ${display(lastDate)} · Dias inteiros`;
  }
  if (!start.dateTime || !end.dateTime) return "Horário não informado";
  const options: Intl.DateTimeFormatOptions = { dateStyle: "short", timeStyle: "short", ...(start.timeZone ? { timeZone: start.timeZone } : {}) };
  return `${new Date(start.dateTime).toLocaleString("pt-BR", options)} — ${new Date(end.dateTime).toLocaleString("pt-BR", options)}`;
}