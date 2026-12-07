import { Link } from "react-router-dom";
import { Icon } from "@iconify/react";
import { useDashboardStats } from "../../hooks/useAttendance";
import { useEvents } from "../../hooks/useEvents";
import { Header } from "../../components/layout/Header";
import { StatCard } from "../../components/features/StatCard";
import { EventStatusBadge } from "../../components/features/EventStatusBadge";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { PageSpinner } from "../../components/ui/Spinner";
import { formatDate, formatDateTime, formatTime } from "../../utils/format";
import { useAuth } from "../../providers/AuthProvider";



export function DashboardPage() {
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: events, isLoading: eventsLoading } = useEvents();
 const {user, } = useAuth();
  if (statsLoading || eventsLoading) return <PageSpinner />;

  const upcomingEvents =
    events?.filter((e) => new Date(e.date) >= new Date()).slice(0, 5) ?? [];

  return (
    <div className="space-y-6">
      <h1 className="font-bold text-brand-500/40">
        Welcome,<br /> <span className="text-brand-500">{user?.name ?? "Admin"}</span>{" "}
        👋
       

        <Badge className=" ">{user?.role.replace("_"," ") || ""}</Badge>
      </h1>

      <Header
        title="Dashboard"
        description="Overview of events, registrations, and attendance"
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Total Events"
          value={stats?.totalEvents ?? 0}
          icon="solar:calendar-linear"
          color="blue"
        />
        <StatCard
          label="Participants"
          value={stats?.totalParticipants ?? 0}
          icon="mingcute:group-3-line"
          color="green"
        />
        <StatCard
          label="Registrations"
          value={stats?.totalRegistrations ?? 0}
          icon="solar:check-read-linear"
          color="amber"
        />
        <StatCard
          label="Attendance Rate"
          value={`${stats?.attendanceRate ?? 0}%`}
          icon="mingcute:chart-bar-2-line"
          color="blue"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3 rounded-2xl border border-gray-100 bg-white overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-900">
              Upcoming Events
            </h2>
            <Link to="/events">
              <Button size="sm" variant="ghost">
                View all
                <Icon
                  icon="mingcute:arrow-right-line"
                  className="h-3.5 w-3.5"
                />
              </Button>
            </Link>
          </div>

          {!upcomingEvents.length ? (
            <div className="flex flex-col items-center py-12">
              <Icon
                icon="mingcute:calendar-2-line"
                className="h-8 w-8 text-gray-200"
              />
              <p className="mt-2 text-sm text-gray-400">No upcoming events</p>
              <Link to="/events/new" className="mt-3">
                <Button size="sm">Create Event</Button>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {upcomingEvents.map((event) => (
                <Link
                  key={event.id}
                  to={`/events/${event.id}`}
                  className="flex items-center justify-between px-5 py-3.5 hover:bg-gray-50/60 transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {event.title}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {formatDate(event.date)} · {formatTime(event.startTime)} ·{" "}
                      {event.location}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs text-gray-500">
                      {event.registrationCount}/{event.capacity}
                    </span>
                    <EventStatusBadge date={event.date} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-2 rounded-2xl border border-gray-100 bg-white overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-900">
              Recent Attendance
            </h2>
            <Link to="/attendance">
              <Button size="sm" variant="ghost">
                View all
                <Icon
                  icon="mingcute:arrow-right-line"
                  className="h-3.5 w-3.5"
                />
              </Button>
            </Link>
          </div>

          {!stats?.recentAttendance.length ? (
            <div className="flex flex-col items-center py-12">
              <Icon
                icon="mingcute:checkbox-line"
                className="h-8 w-8 text-gray-200"
              />
              <p className="mt-2 text-sm text-gray-400">
                No attendance recorded
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {stats.recentAttendance.map((a) => (
                <div key={a.id} className="flex items-start gap-3 px-5 py-3.5">
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-50">
                    <Icon
                      icon="mingcute:check-fill"
                      className="h-3.5 w-3.5 text-green-500"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {a.participant?.name}
                    </p>
                    <p className="text-xs text-gray-400 truncate">
                      {a.event?.title}
                    </p>
                    <p className="text-xs text-gray-300 mt-0.5">
                      {formatDateTime(a.scannedAt)}
                    </p>
                  </div>
                  <Badge
                    variant={a.method === "SCAN" ? "info" : "default"}
                    className="shrink-0"
                  >
                    {a.method === "SCAN" ? "QR" : "Manual"}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          {
            label: "Upcoming",
            value: stats?.upcomingEvents ?? 0,
            icon: "solar:calendar-check-linear",
            color: "blue",
          },
          {
            label: "Past",
            value: stats?.pastEvents ?? 0,
            icon: "solar:history-linear",
            color: "amber",
          },
          {
            label: "Attended",
            value: stats?.totalAttendance ?? 0,
            icon: "solar:check-square-outline",
            color: "green",
          },
          {
            label: "Absent",
            value:
              (stats?.totalRegistrations ?? 0) - (stats?.totalAttendance ?? 0),
            icon: "mingcute:close-circle-line",
            color: "red",
          },
        ].map((s) => (
          <StatCard
            key={s.label}
            label={s.label}
            value={s.value}
            icon={s.icon}
            color={s.color as "blue" | "green" | "amber" | "red"}
          />
        ))}
      </div>
    </div>
  );
}
