import QRCode from "qrcode";

export async function generateQRDataURL(token: string): Promise<string> {
  const payload = JSON.stringify({ token });

  return QRCode.toDataURL(payload, {
    errorCorrectionLevel: "H",
    margin: 2,
    width: 300,
    color: {
      dark: "#111827",
      light: "#ffffff",
    },
  });
}