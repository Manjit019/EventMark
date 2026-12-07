import {
  format,
  formatDistanceToNow,
  isPast,
  isFuture,
  isToday,
} from "date-fns";

export function formatDate(date: string | Date) {
  return format(new Date(date), "MMM d, yyyy");
}

export function formatDateTime(date: string | Date) {
  return format(new Date(date), "MMM d, yyyy · h:mm a");
}

export function formatTime(time?: string | null) {
  if (!time) return "—";
  const [hour, minute] = time.split(":").map(Number);
  const d = new Date();
  d.setHours(hour, minute);
  return format(d, "h:mm a");
}

export function formatRelative(date: string | Date) {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function getEventStatus(
  date: string | Date,
): "upcoming" | "today" | "past" {
  const d = new Date(date);
  if (isToday(d)) return "today";
  if (isFuture(d)) return "upcoming";
  return "past";
}

export function isPastEvent(date: string | Date) {
  return isPast(new Date(date));
}
