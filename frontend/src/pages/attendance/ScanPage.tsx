import { useState, useCallback } from "react";
import { Icon } from "@iconify/react";
import { useScanAttendance } from "../../hooks/useAttendance";
import { useEvents } from "../../hooks/useEvents";
import { useRegistrationsByEvent } from "../../hooks/useRegistrations";
import { useMarkManual } from "../../hooks/useAttendance";
import { QRScanner } from "../../components/features/QRScanner";
import { Header } from "../../components/layout/Header";
import { Button } from "../../components/ui/Button";
import { Select } from "../../components/ui/Select";
import { Badge } from "../../components/ui/Badge";
import { cn } from "../../utils/cn";

type ScanResult =
  | {
      status: "success";
      participantName: string;
      eventTitle: string;
      method: "SCAN" | "MANUAL";
    }
  | { status: "error"; message: string }
  | null;

export function ScanPage() {
  const [cameraActive, setCameraActive] = useState(false);
  const [result, setResult] = useState<ScanResult>(null);
  const [scanning, setScanning] = useState(false);
  const [tab, setTab] = useState<"scan" | "manual">("scan");
  const [selectedEvent, setSelectedEvent] = useState("");
  const [selectedReg, setSelectedReg] = useState("");

  const scanAttendance = useScanAttendance();
  const markManual = useMarkManual(selectedEvent);
  const { data: events } = useEvents();
  const { data: registrations } = useRegistrationsByEvent(selectedEvent);

  const handleScan = useCallback(
    async (token: string) => {
      if (scanning) return;
      setScanning(true);
      setCameraActive(false);

      try {
        const data = await scanAttendance.mutateAsync(token);
        setResult({
          status: "success",
          participantName: data.participant?.name ?? "Unknown",
          eventTitle: data.event?.title ?? "Unknown event",
          method: "SCAN",
        });
      } catch (err: unknown) {
        setResult({
          status: "error",
          message:
            (err as { response?: { data?: { message?: string } } })?.response
              ?.data?.message ?? "Failed to process QR code",
        });
      } finally {
        setScanning(false);
      }
    },
    [scanning, scanAttendance],
  );

  async function handleManual() {
    if (!selectedReg) return;
    try {
      await markManual.mutateAsync(selectedReg);
      const reg = registrations?.find((r) => r.id === selectedReg);
      setResult({
        status: "success",
        participantName: reg?.participant?.name ?? "Unknown",
        eventTitle:
          events?.find((e) => e.id === selectedEvent)?.title ?? "Unknown event",
        method: "MANUAL",
      });
      setSelectedReg("");
    } catch (err: unknown) {
      setResult({
        status: "error",
        message:
          (err as { response?: { data?: { message?: string } } })?.response
            ?.data?.message ?? "Failed to mark attendance",
      });
    }
  }

  function resetScan() {
    setResult(null);
    if (tab === "scan") setCameraActive(true);
  }

  const unattendedRegs = registrations?.filter((r) => !r.attendance) ?? [];

  return (
    <div className="space-y-6 max-w-lg mx-auto">
      <Header
        title="Scan Attendance"
        description="Scan a participant's QR code or mark manually"
      />

      <div className="flex gap-1 rounded-full border border-gray-100 bg-white p-1">
        {(["scan", "manual"] as const).map((t) => (
          <button
            key={t}
            onClick={() => {
              setTab(t);
              setResult(null);
              setCameraActive(false);
            }}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 rounded-full py-2 text-sm font-medium transition-colors",
              tab === t
                ? "bg-brand-600 text-white"
                : "text-gray-500 hover:text-gray-700",
            )}
          >
            <Icon
              icon={
                t === "scan" ? "mingcute:qrcode-2-line" : "mingcute:edit-2-line"
              }
              className="h-4 w-4"
            />
            {t === "scan" ? "Scan QR" : "Manual Entry"}
          </button>
        ))}
      </div>

      <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
        {result ? (
          <ScanResultCard result={result} onReset={resetScan} />
        ) : tab === "scan" ? (
          <>
            <QRScanner onScan={handleScan} active={cameraActive} />
            <Button
              className="w-full"
              variant={cameraActive ? "secondary" : "primary"}
              onClick={() => setCameraActive((v) => !v)}
              disabled={scanning}
            >
              <Icon
                icon={
                  cameraActive
                    ? "solar:camera-off-linear"
                    : "solar:camera-linear"
                }
                className="h-4 w-4"
              />
              {cameraActive ? "Stop Camera" : "Start Camera"}
            </Button>
            {scanning && (
              <p className="text-center text-sm text-gray-500">
                <Icon
                  icon="mingcute:loading-3-line"
                  className="inline h-4 w-4 animate-spin mr-1"
                />
                Processing...
              </p>
            )}
          </>
        ) : (
          <div className="space-y-4">
            <Select
              label="Event"
              placeholder="Select an event..."
              value={selectedEvent}
              onChange={(e) => {
                setSelectedEvent(e.target.value);
                setSelectedReg("");
              }}
              options={
                events?.map((e) => ({ value: e.id, label: e.title })) ?? []
              }
            />
            {selectedEvent && (
              <Select
                label="Participant"
                placeholder={
                  unattendedRegs.length
                    ? "Select a participant..."
                    : "All participants attended"
                }
                value={selectedReg}
                onChange={(e) => setSelectedReg(e.target.value)}
                options={unattendedRegs.map((r) => ({
                  value: r.id,
                  label: `${r.participant?.name} — ${r.participant?.email}`,
                }))}
                disabled={!unattendedRegs.length}
              />
            )}
            <Button
              className="w-full"
              onClick={handleManual}
              loading={markManual.isPending}
              disabled={!selectedReg}
            >
              <Icon icon="solar:check-circle-bold" className="h-4 w-4" />
              Mark as Attended
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function ScanResultCard({
  result,
  onReset,
}: {
  result: NonNullable<ScanResult>;
  onReset: () => void;
}) {
  const isSuccess = result.status === "success";

  return (
    <div className="flex flex-col items-center gap-4 py-4 text-center">
      <div
        className={cn(
          "flex h-16 w-16 items-center justify-center rounded-full",
          isSuccess ? "bg-green-50" : "bg-red-50",
        )}
      >
        <Icon
          icon={
            isSuccess ? "solar:check-circle-bold" : "solar:close-circle-bold"
          }
          className={cn(
            "h-9 w-9",
            isSuccess ? "text-green-500" : "text-red-500",
          )}
        />
      </div>

      {isSuccess ? (
        <>
          <div>
            <p className="text-lg font-semibold text-gray-900">
              {result.participantName}
            </p>
            <p className="text-sm text-gray-500">{result.eventTitle}</p>
          </div>
          <Badge variant="success">
            Attendance recorded via{" "}
            {result.method === "SCAN" ? "QR scan" : "manual entry"}
          </Badge>
        </>
      ) : (
        <>
          <div>
            <p className="text-base font-semibold text-gray-900">Failed</p>
            <p className="text-sm text-gray-500">{result.message}</p>
          </div>
        </>
      )}

      <Button variant="secondary" onClick={onReset} className="mt-2">
        <Icon icon="mingcute:refresh-2-line" className="h-4 w-4" />
        {isSuccess ? "Scan Another" : "Try Again"}
      </Button>
    </div>
  );
}
