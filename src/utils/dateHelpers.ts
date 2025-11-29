import {
  addDays,
  endOfMonth,
  endOfWeek,
  format,
  startOfMonth,
  startOfWeek,
} from "date-fns";

export const toISO = (d: Date) => format(d, "yyyy-MM-dd");
export const todayISO = toISO(new Date());

export const getMonthGridDays = (month: Date): { days: Date[]; label: string } => {
  const start = startOfWeek(startOfMonth(month), { weekStartsOn: 0 });
  const end = endOfWeek(endOfMonth(month), { weekStartsOn: 0 });

  const days: Date[] = [];
  let d = start;
  while (d <= end) {
    days.push(d);
    d = addDays(d, 1);
  }

  return { days, label: format(month, "MMMM yyyy") };
};
