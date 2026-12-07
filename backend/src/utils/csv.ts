import { stringify } from "csv-stringify/sync";

export function toCSV(records: Record<string, unknown>[]): string {
  if (records.length === 0) return "";
  return stringify(records, { header: true });
}
