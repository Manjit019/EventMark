import nodemailer from "nodemailer";
import { env } from "../config/env";

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: false,
  auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
});

export async function sendRegistrationEmail(opts: {
  to: string;
  participantName: string;
  eventTitle: string;
  eventDate: string;
  eventLocation: string;
  qrDataURL: string;
  token: string;
}) {
  await transporter.sendMail({
    from: env.SMTP_FROM,
    to: opts.to,
    subject: `Your ticket for ${opts.eventTitle}`,
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto">
        <h2 style="color:#4f46e5">You're registered!</h2>
        <p>Hi <strong>${opts.participantName}</strong>,</p>
        <p>Your registration for <strong>${opts.eventTitle}</strong> is confirmed.</p>
        <table style="width:100%;border-collapse:collapse;margin:16px 0">
          <tr>
            <td style="padding:8px 0;color:#6b7280;font-size:14px">Date</td>
            <td style="padding:8px 0;font-size:14px;font-weight:600">${opts.eventDate}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#6b7280;font-size:14px">Location</td>
            <td style="padding:8px 0;font-size:14px;font-weight:600">${opts.eventLocation}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#6b7280;font-size:14px">Token</td>
            <td style="padding:8px 0;font-size:14px;font-weight:600;font-family:monospace">${opts.token}</td>
          </tr>
        </table>
        <p style="font-size:14px;color:#374151">Present this QR code at the entrance:</p>
        <div style="text-align:center;margin:24px 0">
          <img src="${opts.qrDataURL}" alt="QR Code" style="width:200px;height:200px" />
        </div>
        <p style="font-size:12px;color:#9ca3af">If you did not register for this event, ignore this email.</p>
      </div>
    `,
  });
}
