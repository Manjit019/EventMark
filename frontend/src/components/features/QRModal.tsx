
import { downloadPass } from "../../utils/downloadPass";
import type { Event, Registration } from "../../types";
import { Badge } from "../ui/Badge";
import { Icon } from "@iconify/react";
import { useRegistrationQR } from "../../hooks/useRegistrations";
import { Modal } from "../ui/Modal";
import { formatDate } from "../../utils/format";
import { Button } from "../ui/Button";

export function QRModal({
  registration,
  onClose,
  event,
}: {
  registration: Registration;
  onClose: () => void;
  event: Event;
}) {
  const { data, isLoading } = useRegistrationQR(registration.id);

  const handleDownload = async () => {
    if (!data?.qrDataURL) return;
    await downloadPass(
      {
        eventTitle: event.title,
        about : event.description,
        eventDate: formatDate(event.date),
        eventLocation: event.location,
        startTime: event.startTime,
        endTime: event.endTime,
        participantName: registration.participant?.name ?? "",
        participantEmail: registration.participant?.email ?? "",
        participantOrg : registration.participant?.organization ?? "",
        ticketNo: registration.id.slice(0, 8).toUpperCase(),
        qrDataURL: data.qrDataURL,
        coverImage: event.coverImage
          ? `http://localhost:5000${event.coverImage}`
          : undefined,
      },
      `${event.title}-pass-${registration.id.slice(0, 8)}`,
    );
  };

  return (
    <Modal open onClose={onClose} title="Event Pass" size="sm">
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

        {data?.qrDataURL && (
          <div className="flex gap-2 w-full pt-1">
            <Button variant="secondary" className="flex-1 cursor-pointer" onClick={onClose}>
                <Icon icon="mingcute:close-circle-line" className="h-4 w-4" />
              Close
            </Button>
            <Button className="flex-1 cursor-pointer" onClick={handleDownload}>
              <Icon icon="mingcute:download-3-line" className="h-4 w-4" />
              Download 
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
}
