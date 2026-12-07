import { getEventStatus } from "../../utils/format";
import { Badge } from "../ui/Badge";


export function EventStatusBadge({ date }: { date: string }) {
  const status = getEventStatus(date);
  return (
    <Badge
      variant={
        status === "upcoming"
          ? "info"
          : status === "today"
            ? "success"
            : "default"
      }
    >
      {status === "upcoming"
        ? "Upcoming"
        : status === "today"
          ? "Today"
          : "Past"}
    </Badge>
  );
}
