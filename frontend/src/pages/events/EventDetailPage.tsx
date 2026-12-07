import { useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { Icon } from "@iconify/react";
import { useEvent } from "../../hooks/useEvents";
import {
  useCreateRegistration,
  useDeleteRegistration,
  useRegistrationQR,
  useRegistrationsByEvent,
} from "../../hooks/useRegistrations";
import { useParticipants } from "../../hooks/useParticipants";
import type { Registration } from "../../types";
import { PageSpinner } from "../../components/ui/Spinner";
import { Header } from "../../components/layout/Header";
import { Button } from "../../components/ui/Button";
import { StatCard } from "../../components/features/StatCard";
import { EventStatusBadge } from "../../components/features/EventStatusBadge";
import { formatDate, formatDateTime, formatTime } from "../../utils/format";
import { Badge } from "../../components/ui/Badge";
import { Modal } from "../../components/ui/Modal";
import { Select } from "../../components/ui/Select";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { Table } from "../../components/ui/Table";

export function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: event, isLoading } = useEvent(id!);
  const { data: registrations } = useRegistrationsByEvent(id!);
  const { data: participants } = useParticipants();

  const createRegistration = useCreateRegistration(id!);
  const deleteRegistration = useDeleteRegistration(id!);

  const [addOpen, setAddOpen] = useState(false);
  const [selectedParticipantId, setSelectedParticipantId] = useState("");
  const [addError, setAddError] = useState("");
  const [deletingReg, setDeletingReg] = useState<Registration | null>(null);
  const [viewingQR, setViewingQR] = useState<Registration | null>(null);

  if (isLoading) return <PageSpinner />;
  if (!event) return <p className="text-sm text-gray-500">Event not found.</p>;

  const registeredIds = new Set(registrations?.map((r) => r.participantId));
  const unregistered =
    participants?.filter((p) => !registeredIds.has(p.id)) ?? [];
  const attendedCount = registrations?.filter((r) => r.attendance).length ?? 0;
  const rate = registrations?.length
    ? Math.round((attendedCount / registrations.length) * 100)
    : 0;

  async function handleAddParticipant() {
    if (!selectedParticipantId) return;
    setAddError("");
    try {
      await createRegistration.mutateAsync(selectedParticipantId);
      setAddOpen(false);
      setSelectedParticipantId("");
    } catch (err: unknown) {
      setAddError(
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Failed to register participant",
      );
    }
  }

  const columns = [
    {
      key: "participant",
      header: "Participant",
      render: (reg: Registration) => (
        <div>
          <Link
            to={`/participants/${reg.participant?.id}`}
            className="font-medium text-gray-900 hover:text-brand-600 transition-colors"
          >
            {reg.participant?.name}
          </Link>

          <p className="text-xs text-gray-400">{reg.participant?.email}</p>
        </div>
      ),
    },

    {
      key: "status",
      header: "Status",
      render: (reg: Registration) => (
        <Badge variant={reg.attendance ? "success" : "default"}>
          {reg.attendance ? "Attended" : "Registered"}
        </Badge>
      ),
    },

    {
      key: "scannedAt",
      header: "Scanned At",
      mobileHidden: true,
      render: (reg: Registration) => (
        <span className="text-xs text-gray-500">
          {reg.attendance ? formatDateTime(reg.attendance.scannedAt) : "—"}
        </span>
      ),
    },

    {
      key: "actions",
      header: "",
      className: "text-right",
      render: (reg: Registration) => (
        <div
          className="flex items-center justify-end gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <Button
            size="sm"
            variant="ghost"
            title="View QR"
            onClick={() => setViewingQR(reg)}
          >
            <Icon icon="mingcute:qrcode-2-line" className="h-3.5 w-3.5" />
          </Button>

          {!reg.attendance && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setDeletingReg(reg)}
            >
              <Icon
                icon="mingcute:delete-2-line"
                className="h-3.5 w-3.5 text-red-400"
              />
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <Header
        title={event.title}
        actions={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => navigate(-1)}>
              <Icon icon="mingcute:arrow-left-line" className="h-4 w-4" />
              Back
            </Button>
            <Button
              variant="secondary"
              onClick={() => navigate(`/events/${id}/edit`)}
            >
              <Icon icon="mingcute:edit-2-line" className="h-4 w-4" />
              Edit
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Registered"
          value={registrations?.length ?? 0}
          icon="mingcute:group-3-line"
          color="blue"
        />
        <StatCard
          label="Attended"
          value={attendedCount}
          icon="mingcute:checkbox-line"
          color="green"
        />
        <StatCard
          label="Absent"
          value={(registrations?.length ?? 0) - attendedCount}
          icon="mingcute:close-circle-line"
          color="red"
        />
        <StatCard
          label="Attend Rate"
          value={`${rate}%`}
          icon="mingcute:chart-bar-2-line"
          color="amber"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">
            Event Info
          </h3>
          <dl className="space-y-3 text-sm">
            <Row
              label="Status"
              value={<EventStatusBadge date={event.date} />}
            />
            <Row label="Date" value={formatDate(event.date)} />
            <Row
              label="Time"
              value={`${formatTime(event.startTime)} – ${formatTime(event.endTime)}`}
            />
            <Row label="Location" value={event.location} />
            <Row
              label="Capacity"
              value={`${registrations?.length ?? 0} / ${event.capacity}`}
            />
            {event.description && (
              <Row label="About" value={event.description} />
            )}
          </dl>
        </div>

        <div className="lg:col-span-2 rounded-2xl border border-gray-100 bg-white overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h3 className="text-sm font-semibold text-gray-900">
              Registrations{" "}
              <span className="ml-1.5 text-gray-400 font-normal">
                {registrations?.length ?? 0}
              </span>
            </h3>
            <Button
              size="sm"
              onClick={() => setAddOpen(true)}
              disabled={unregistered.length === 0}
            >
              <Icon icon="mingcute:user-add-2-line" className="h-3.5 w-3.5" />
              Add Participant
            </Button>
          </div>
          <div className="p-2">
            <Table<Registration>
              columns={columns}
              data={registrations ?? []}
              keyExtractor={(reg) => reg.id}
              emptyContent={<EmptyRegistrations />}
            />
          </div>
        </div>
      </div>

      <Modal
        open={addOpen}
        onClose={() => {
          setAddOpen(false);
          setAddError("");
        }}
        title="Register Participant"
        size="sm"
      >
        <div className="space-y-4">
          {addError && <p className="text-sm text-red-500">{addError}</p>}
          <Select
            label="Participant"
            placeholder="Select a participant..."
            value={selectedParticipantId}
            onChange={(e) => setSelectedParticipantId(e.target.value)}
            options={unregistered.map((p) => ({
              value: p.id,
              label: `${p.name} — ${p.email}`,
            }))}
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleAddParticipant}
              loading={createRegistration.isPending}
              disabled={!selectedParticipantId}
            >
              Register
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deletingReg}
        title="Remove registration"
        description={`Remove ${deletingReg?.participant?.name ?? "this participant"} from this event?`}
        loading={deleteRegistration.isPending}
        onCancel={() => setDeletingReg(null)}
        onConfirm={async () => {
          const id = deletingReg?.id;
          if (!id) return;
          setDeletingReg(null);
          await deleteRegistration.mutateAsync(id);
        }}
      />

      {viewingQR && (
        <QRModal registration={viewingQR} onClose={() => setViewingQR(null)} />
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex gap-2">
      <dt className="w-20 shrink-0 text-gray-400">{label}</dt>
      <dd className="text-gray-700">{value}</dd>
    </div>
  );
}

function QRModal({
  registration,
  onClose,
}: {
  registration: Registration;
  onClose: () => void;
}) {
  const { data, isLoading } = useRegistrationQR(registration.id);

  return (
    <Modal open onClose={onClose} title="Participant QR Code" size="sm">
      <div className="flex flex-col items-center gap-4 py-2">
        <div>
          <p className="text-center text-sm font-medium text-gray-900">
            {registration.participant?.name}
          </p>
          <p className="text-center text-xs text-gray-400">
            {registration.participant?.email}
          </p>
        </div>
        {isLoading ? (
          <div className="h-48 w-48 flex items-center justify-center">
            <Icon
              icon="mingcute:loading-3-line"
              className="h-6 w-6 animate-spin text-gray-400"
            />
          </div>
        ) : data?.qrDataURL ? (
          <img
            src={data.qrDataURL}
            alt="QR Code"
            className="h-52 w-52 rounded-lg border border-gray-100 p-2"
          />
        ) : null}
        {data?.attended && (
          <Badge variant="success">
            <Icon icon="mingcute:check-circle-fill" className="h-3 w-3 mr-1" />
            Already attended
          </Badge>
        )}
        <p className="text-2xs text-gray-300 font-mono">{registration.id}</p>
      </div>
    </Modal>
  );
}

function EmptyRegistrations() {
  return (
    <div className="flex flex-col items-center py-12 text-center">
      <Icon icon="mingcute:group-3-line" className="h-8 w-8 text-gray-200" />

      <p className="mt-2 text-sm text-gray-400">
        No participants registered yet
      </p>
    </div>
  );
}