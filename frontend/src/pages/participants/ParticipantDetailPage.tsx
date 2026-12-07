import { useNavigate, useParams, Link } from "react-router-dom";
import { Icon } from "@iconify/react";
import { useParticipant } from "../../hooks/useParticipants";
import { Header } from "../../components/layout/Header";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";
import { PageSpinner } from "../../components/ui/Spinner";
import { EventStatusBadge } from "../../components/features/EventStatusBadge";
import { formatDate, formatDateTime } from "../../utils/format";

export function ParticipantDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: participant, isLoading } = useParticipant(id!);

  if (isLoading) return <PageSpinner />;
  if (!participant)
    return <p className="text-sm text-gray-500">Participant not found.</p>;

  const attended =
    participant.registrations?.filter((r) => r.attendance).length ?? 0;

  return (
    <div className="space-y-6 max-w-3xl">
      <Header
        title={participant.name}
        description={participant.email}
        actions={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => navigate(-1)}>
              <Icon icon="mingcute:arrow-left-line" className="h-4 w-4" />
              Back
            </Button>
            <Button
              variant="secondary"
              onClick={() => navigate(`/participants/${id}/edit`)}
            >
              <Icon icon="mingcute:edit-2-line" className="h-4 w-4" />
              Edit
            </Button>
          </div>
        }
      />

      <div className="flex gap-4 flex-col lg:flex-row">
        <div className="rounded-2xl border border-gray-100 bg-white p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Profile</h3>
          <dl className="space-y-3 text-sm">
            <Row label="Email" value={participant.email} />
            <Row label="Phone" value={participant.phone ?? "—"} />
            <Row label="Org" value={participant.organization ?? "—"} />
            <Row label="Joined" value={formatDate(participant.createdAt)} />
            <Row
              label="Stats"
              value={
                <span>
                  <span className="font-medium text-gray-900">{attended}</span>
                  <span className="text-gray-400">
                    {" "}
                    of {participant.registrations?.length ?? 0} attended
                  </span>
                </span>
              }
            />
          </dl>
        </div>

        <div className=" rounded-2xl border border-gray-100 bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h3 className="text-sm font-semibold text-gray-900">
              Event History{" "}
              <span className="ml-1.5 text-gray-400 font-normal">
                {participant.registrations?.length ?? 0}
              </span>
            </h3>
          </div>

          {!participant.registrations?.length ? (
            <div className="flex flex-col items-center py-12">
              <Icon
                icon="mingcute:calendar-2-line"
                className="h-8 w-8 text-gray-200"
              />
              <p className="mt-2 text-sm text-gray-400">
                Not registered for any events
              </p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Event
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Date
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Attended
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {participant.registrations.map((reg) => (
                  <tr
                    key={reg.id}
                    className="hover:bg-gray-50/60 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <Link
                        to={`/events/${reg.event?.id}`}
                        className="font-medium text-gray-900 hover:text-brand-600 transition-colors"
                      >
                        {reg.event?.title}
                      </Link>
                      <p className="text-xs text-gray-400">
                        {reg.event?.location}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-gray-600 text-xs">
                      {reg.event ? formatDate(reg.event.date) : "—"}
                    </td>
                    <td className="px-4 py-3">
                      {reg.event && <EventStatusBadge date={reg.event.date} />}
                    </td>
                    <td className="px-4 py-3">
                      {reg.attendance ? (
                        <div>
                          <Badge variant="success">Attended</Badge>
                          <p className="text-2xs text-gray-400 mt-0.5">
                            {formatDateTime(reg.attendance.scannedAt)}
                          </p>
                        </div>
                      ) : (
                        <Badge variant="default">Absent</Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex gap-2">
      <dt className="w-14 shrink-0 text-gray-400">{label}</dt>
      <dd className="text-gray-700">{value}</dd>
    </div>
  );
}
