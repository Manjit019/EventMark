import { Icon } from "@iconify/react";
import { forwardRef } from "react";

interface QRPassCardProps {
  eventTitle: string;
  about ?: string;
  eventDate: string;
  eventLocation: string;
  startTime: string;
  endTime: string;
  participantName: string;
  participantEmail: string;
  participantOrg ?: string;
  ticketNo: string;
  token?: string;
  qrDataURL: string;
  coverImage?: string;
}

export const QRPassCard = forwardRef<HTMLDivElement, QRPassCardProps>(
  (
    {
      eventTitle,
      about,
      eventDate,
      eventLocation,
      startTime,
      endTime,
      participantName,
      participantEmail,
      participantOrg,
      ticketNo,
      qrDataURL,
      coverImage,
    },
    ref,
  ) => {
    return (
      <div
        ref={ref}
        className="relative flex  w-95 flex-col overflow-hidden rounded-3xl bg-white text-slate-900 shadow-2xl"
      >
        {/* Event cover */}
        <div className="relative shrink-0 overflow-hidden bg-[#172554]">
          {coverImage && (
            <img
              src={coverImage}
              crossOrigin="anonymous"
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-[#0b1125]/95 via-[#172554]/45 to-[#172554]/20" />

          <div className="relative flex h-full flex-col justify-between p-6">
            <div>
              <p className="mb-2 text-[8px] font-extrabold uppercase tracking-[2px] text-brand-500/75">
                Your invitation
              </p>

              <h1 className="max-w-full overflow-hidden text-ellipsis whitespace-nowrap text-[25px] font-bold leading-tight tracking-[-0.8px] text-white">
                {eventTitle}
              </h1>
              <h3 className="text-2xs font-normal line-clamp-2 text-white/60">
                {about}
              </h3>
            </div>

            <div className="flex gap-1 items-center flex-wrap mt-4">
              <div className="flex items-center gap-1 bg-brand-50/20 px-2 py-1 rounded-md">
                <Icon
                  icon="solar:calendar-linear"
                  className="h-3 w-3 text-indigo-200"
                />
                <span className="text-[11px] font-medium text-slate-300">
                  {eventDate} ● {startTime} – {endTime}
                </span>
              </div>
              <div className="flex items-center gap-1 bg-brand-50/20 px-2 py-1 rounded-md">
                <Icon
                  icon="solar:map-point-linear"
                  className="h-3 w-3 text-indigo-200"
                />
                <span className="text-[11px] font-medium text-slate-300">
                  {eventLocation}
                </span>
              </div>
            </div>
          </div>

          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 1000 30"
            preserveAspectRatio="none"
            className="absolute -bottom-px left-0 z-10 block h-3 w-full"
          >
            <path
              d="
      M0 30
      V15
      Q12.5 0 25 15
      T50 15 T75 15 T100 15
      T125 15 T150 15 T175 15
      T200 15 T225 15 T250 15
      T275 15 T300 15 T325 15
      T350 15 T375 15 T400 15
      T425 15 T450 15 T475 15
      T500 15 T525 15 T550 15
      T575 15 T600 15 T625 15
      T650 15 T675 15 T700 15
      T725 15 T750 15 T775 15
      T800 15 T825 15 T850 15
      T875 15 T900 15 T925 15
      T950 15 T975 15 T1000 15
      V30 Z
    "
              fill="white"
            />
          </svg>
        </div>

        <div className="grid grid-cols-2 items-start mt-4">
          {/* Attendee */}
          <div className="shrink-0 px-6 ">
            <p className="text-[9px] font-bold uppercase tracking-[2px] text-slate-400">
              Registered attendee
            </p>

            <h2 className="mt-2 line-clamp-2 leading-5 text-[19px] font-bold tracking-[-0.5px] text-slate-900">
              {participantName}
            </h2>

            <p className="mt-1 truncate text-[11px] text-slate-500">
              {participantEmail}
            </p>

            <p className="mt-1 truncate text-[11px] text-slate-500 ">
              <span className="font-semibold ">Organization : </span><br />
              {participantOrg}
            </p>

            <div className="mt-4 ">
              <p className="text-[9px] font-bold uppercase tracking-tight text-slate-400 mb-2">
                Ticket No :
              </p>

              <span className="rounded-md border border-brand-100 bg-brand-50 px-3 py-1.5 text-[11px] font-bold tracking-wide text-brand-500">
                #{ticketNo}
              </span>
            </div>
          </div>

          {/* QR section */}
          <div className="flex flex-1 flex-col items-center justify-centerpx-6 pb-4 pt-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-[0_4px_18px_rgba(15,23,42,0.04)]">
              {qrDataURL ? (
                <img
                  src={qrDataURL}
                  alt="Ticket QR code"
                  className="block h-[142px] w-[142px] object-contain"
                />
              ) : (
                <div className="flex h-[142px] w-[142px] items-center justify-center bg-slate-100 text-xs text-slate-400">
                  QR unavailable
                </div>
              )}
            </div>

            <p className="mt-3 text-[11px] font-bold text-slate-700">
              Scan to verify your ticket
            </p>
            <p className="mt-1 text-[9px] text-slate-400">
              Keep this pass ready at the entrance
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex shrink-0 items-center justify-between border-t border-slate-100 border-dotted bg-white px-5 py-3">
          <span className="text-[9px] font-bold uppercase tracking-[1.8px] text-brand-500">
            <Icon icon={"solar:qrcode-linear"} />
            EventMark
          </span>

          <span className="text-[9px] font-medium tracking-wide text-slate-400">
            OFFICIAL EVENT PASS
          </span>
        </div>
      </div>
    );
  },
);

QRPassCard.displayName = "QRPassCard";
