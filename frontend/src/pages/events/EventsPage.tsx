import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import { useEvents, useDeleteEvent } from "../../hooks/useEvents";
import { Header } from "../../components/layout/Header";
import { Button } from "../../components/ui/Button";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { PageSpinner } from "../../components/ui/Spinner";
import { EventStatusBadge } from "../../components/features/EventStatusBadge";
import { formatDate, formatTime } from "../../utils/format";
import type { Event } from "../../types";
import { Table } from "../../components/ui/Table";


export function EventsPage() {
  const { data: events, isLoading, error } = useEvents();
  const deleteEvent = useDeleteEvent();
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState<Event | null>(null);

  const columns = [
    {
      key: "event",
      header: "Event",
      render: (event: Event) => (
        <div>
          <Link
            to={`/events/${event.id}`}
            className="font-medium text-gray-900 hover:text-brand-600 transition-colors"
          >
            {event.title}
          </Link>

          <p className="mt-0.5 text-xs text-gray-400">{event.location}</p>
        </div>
      ),
    },

    {
      key: "date",
      header: "Date",
      render: (event: Event) => (
        <div>
          <span>{formatDate(event.date)}</span>

          <p className="text-xs text-gray-400">
            {formatTime(event.startTime)} – {formatTime(event.endTime)}
          </p>
        </div>
      ),
    },

    {
      key: "status",
      header: "Status",
      render: (event: Event) => <EventStatusBadge date={event.date} />,
    },

    {
      key: "registrations",
      header: "Registrations",
      render: (event: Event) => (
        <>
          <span className="font-medium text-gray-900">
            {event.registrationCount ?? 0}
          </span>

          <span className="text-gray-400">/{event.capacity}</span>
        </>
      ),
    },

    {
      key: "attendance",
      header: "Attendance",
      render: (event: Event) => {
        const percentage =
          (event.registrationCount ?? 0) > 0
            ? Math.round(
                ((event.attendanceCount ?? 0) /
                  (event.registrationCount ?? 1)) *
                  100,
              )
            : 0;

        return (event.registrationCount ?? 0) > 0 ? (
          <div className="flex items-center gap-2">
            <div className="h-1.5 w-20 overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full bg-green-500"
                style={{ width: `${percentage}%` }}
              />
            </div>

            <span className="text-xs text-gray-500">{percentage}%</span>
          </div>
        ) : (
          <span className="text-xs text-gray-400">—</span>
        );
      },
    },

    {
      key: "actions",
      header: "",
      className: "text-right",
      render: (event: Event) => (
        <div
          className="flex items-center justify-end gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <Button
            size="sm"
            variant="ghost"
            onClick={() => navigate(`/events/${event.id}/edit`)}
          >
            <Icon icon="mingcute:edit-2-line" className="h-3.5 w-3.5" />
          </Button>

          <Button size="sm" variant="ghost" onClick={() => setDeleting(event)}>
            <Icon
              icon="mingcute:delete-2-line"
              className="h-3.5 w-3.5 text-red-400"
            />
          </Button>
        </div>
      ),
    },
  ];

  if (isLoading) return <PageSpinner />;

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Icon icon="mingcute:warning-line" className="h-10 w-10 text-red-300" />
        <p className="mt-3 text-sm text-gray-500">Failed to load events</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Header
        title="Events"
        description={`${events?.length ?? 0} total events`}
        actions={
          <Button onClick={() => navigate("/events/new")}>
            <Icon icon="mingcute:add-circle-fill" className="h-4 w-4" />
            New Event
          </Button>
        }
      />

      <Table<Event>
        columns={columns}
        data={events ?? []}
        keyExtractor={(event) => event.id}
        onRowClick={(event) => navigate(`/events/${event.id}`)}
        emptyContent={<EmptyEvents />}
      />

      <ConfirmDialog
        open={!!deleting}
        title="Delete event"
        description={`"${deleting?.title ?? ""}" and all its registrations will be permanently deleted.`}
        loading={deleteEvent.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={async () => {
          const id = deleting?.id;
          if (!id) return;
          setDeleting(null);
          await deleteEvent.mutateAsync(id);
        }}
      />
    </div>
  );
}

function EmptyEvents() {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-gray-200 bg-white py-16">
      <Icon
        icon="mingcute:calendar-2-line"
        className="h-10 w-10 text-gray-300"
      />
      <p className="mt-3 text-sm font-medium text-gray-500">No events yet</p>
      <p className="mt-1 text-xs text-gray-400">
        Create your first event to get started.
      </p>
      <Button
        className="mt-5"
        size="sm"
        onClick={() => navigate("/events/new")}
      >
        <Icon icon="mingcute:add-circle-fill" className="h-4 w-4" />
        New Event
      </Button>
    </div>
  );
}
