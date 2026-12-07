import { useState } from "react";
import { Icon } from "@iconify/react";
import { useEvents } from "../../hooks/useEvents";
import {
  useAttendanceByEvent,
  useEventStats,
  useDeleteAttendance,
} from "../../hooks/useAttendance";
import { Header } from "../../components/layout/Header";
import { Button } from "../../components/ui/Button";
import { Select } from "../../components/ui/Select";
import { Badge } from "../../components/ui/Badge";
import { StatCard } from "../../components/features/StatCard";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { PageSpinner } from "../../components/ui/Spinner";
import { formatDateTime } from "../../utils/format";
import type { Attendance } from "../../types";
import { attendanceApi } from "../../api/attandance";

export function AttendancePage() {
  const [selectedEvent, setSelectedEvent] = useState("");
  const [methodFilter, setMethodFilter] = useState("");
  const [search, setSearch] = useState("");
  const [deletingRecord, setDeletingRecord] = useState<Attendance | null>(null);
  const [exporting, setExporting] = useState(false);

  const { data: events, isLoading: eventsLoading } = useEvents();
  const { data: records, isLoading: recordsLoading } = useAttendanceByEvent(
    selectedEvent,
    { method: methodFilter || undefined, search: search || undefined },
  );
  const { data: stats } = useEventStats(selectedEvent);
  const deleteAttendance = useDeleteAttendance();

  if (eventsLoading) return <PageSpinner />;

  async function handleExport() {
    if (!selectedEvent) return;
    setExporting(true);
    try {
      const res = await attendanceApi.exportCSV(selectedEvent);
      const url = URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement("a");
      a.href = url;
      a.download = `attendance-${selectedEvent}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="space-y-6">
      <Header
        title="Attendance Records"
        description="View, filter, and export attendance data by event"
        actions={
          selectedEvent && (
            <Button
              variant="secondary"
              onClick={handleExport}
              loading={exporting}
            >
              <Icon icon="mingcute:download-2-line" className="h-4 w-4" />
              Export CSV
            </Button>
          )
        }
      />

      <div className="rounded-xl border border-gray-100 bg-white p-4">
        <div className="flex flex-wrap gap-3">
          <div className="w-64">
            <Select
              placeholder="Select an event..."
              value={selectedEvent}
              onChange={(e) => {
                setSelectedEvent(e.target.value);
                setSearch("");
                setMethodFilter("");
              }}
              options={
                events?.map((e) => ({ value: e.id, label: e.title })) ?? []
              }
            />
          </div>

          {selectedEvent && (
            <>
              <Select
                value={methodFilter}
                onChange={(e) => setMethodFilter(e.target.value)}
                options={[
                  { value: "", label: "All methods" },
                  { value: "SCAN", label: "QR Scan" },
                  { value: "MANUAL", label: "Manual" },
                ]}
              />
              <div className="relative">
                <Icon
                  icon="mingcute:search-2-line"
                  className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search participant..."
                  className="w-52 rounded-md border border-gray-200 bg-white pl-9 pr-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 hover:border-gray-300 transition-colors"
                />
              </div>
            </>
          )}
        </div>
      </div>

      {selectedEvent && stats && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard
            label="Registered"
            value={stats.registered}
            icon="mingcute:group-3-line"
            color="blue"
          />
          <StatCard
            label="Attended"
            value={stats.attended}
            icon="mingcute:checkbox-line"
            color="green"
          />
          <StatCard
            label="Absent"
            value={stats.absent}
            icon="mingcute:close-circle-line"
            color="red"
          />
          <StatCard
            label="Attend Rate"
            value={`${stats.attendanceRate}%`}
            icon="mingcute:chart-bar-2-line"
            color="amber"
          />
        </div>
      )}

      {!selectedEvent ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-white py-20">
          <Icon
            icon="solar:calendar-linear"
            className="h-10 w-10 text-gray-300"
          />
          <p className="mt-3 text-sm font-medium text-gray-500">
            Select an event to view attendance
          </p>
        </div>
      ) : recordsLoading ? (
        <PageSpinner />
      ) : !records?.length ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-gray-200 bg-white py-16">
          <Icon
            icon="mingcute:checkbox-line"
            className="h-10 w-10 text-gray-300"
          />
          <p className="mt-3 text-sm font-medium text-gray-500">
            {search || methodFilter
              ? "No records match your filters"
              : "No attendance recorded yet"}
          </p>
        </div>
      ) : (
        <div className="rounded-lg border border-gray-100 bg-white overflow-hidden">
          <div className="border-b border-gray-100 px-5 py-3 flex items-center justify-between">
            <p className="text-sm text-gray-500">
              <span className="font-medium text-gray-900">
                {records.length}
              </span>{" "}
              Record{records.length !== 1 ? "s" : ""}
              {(search || methodFilter) && " matching filters"}
            </p>
          </div>

          <div className="w-full overflow-x-auto border border-gray-100">
            <table className="w-full min-w-212.5 text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Participant
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Organization
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Method
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Scanned At
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Scanned By
                  </th>
                  <th className="w-16 px-4 py-3" />
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-50">
                {records.map((record) => (
                  <tr
                    key={record.id}
                    className="transition-colors hover:bg-gray-50/60"
                  >
                    <td className="px-4 py-3">
                      <p className="whitespace-nowrap font-medium text-gray-900">
                        {record.participant?.name}
                      </p>
                      <p className="max-w-[220px] truncate text-xs text-gray-400">
                        {record.participant?.email}
                      </p>
                    </td>

                    <td className="px-4 py-3 text-xs text-gray-600">
                      <span className="block max-w-[180px] truncate">
                        {record.participant?.organization ?? (
                          <span className="text-gray-300">—</span>
                        )}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3">
                      <Badge
                        variant={record.method === "SCAN" ? "info" : "default"}
                      >
                        <Icon
                          icon={
                            record.method === "SCAN"
                              ? "mingcute:qrcode-2-line"
                              : "mingcute:edit-2-line"
                          }
                          className="mr-1 h-3 w-3"
                        />
                        {record.method === "SCAN" ? "QR Scan" : "Manual"}
                      </Badge>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-xs text-gray-600">
                      {formatDateTime(record.scannedAt)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-xs text-gray-600">
                      {record.scannedBy?.name ?? "—"}
                    </td>

                    <td className="px-4 py-3 text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDeletingRecord(record)}
                      >
                        <Icon
                          icon="mingcute:delete-2-line"
                          className="h-3.5 w-3.5 text-red-400"
                        />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deletingRecord}
        title="Remove attendance record"
        description={`Remove attendance record for ${deletingRecord?.participant?.name}? This cannot be undone.`}
        loading={deleteAttendance.isPending}
        onCancel={() => setDeletingRecord(null)}
        onConfirm={async () => {
          await deleteAttendance.mutateAsync(deletingRecord!.id);
          setDeletingRecord(null);
        }}
      />
    </div>
  );
}
