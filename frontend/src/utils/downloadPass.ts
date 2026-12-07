import { toPng } from "html-to-image";
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { QRPassCard } from "../components/features/QRPasssCard";

interface PassProps {
  eventTitle: string;
  about ?: string,
  eventDate: string;
  eventLocation: string;
  startTime: string;
  endTime: string;
  participantName: string;
  participantEmail: string;
  participantOrg : string;
  ticketNo: string;
  qrDataURL: string;
  coverImage?: string;
}

export const downloadPass = async (props: PassProps, filename: string) => {
  const container = document.createElement("div");
  container.style.cssText = `
    position: fixed;
    top: -9999px;
    left: -9999px;
    width: 480px;
    display: flex;
    align-items: flex-start;
  `;
  document.body.appendChild(container);

  const root = createRoot(container);
  root.render(createElement(QRPassCard, props));

  await new Promise((r) => setTimeout(r, 400));

  try {
    const dataUrl = await toPng(container.firstChild as HTMLElement, {
      quality: 1,
      pixelRatio: 2,
    });

    const link = document.createElement("a");
    link.download = `${filename}.png`;
    link.href = dataUrl;
    link.click();
  } finally {
    root.unmount();
    document.body.removeChild(container);
  }
};
