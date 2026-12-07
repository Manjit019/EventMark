import type { ReactNode } from "react";
import { cn } from "../../utils/cn";

interface Column<T> {
  key?: keyof T | string;
  header: string;
  render?: (row: T) => ReactNode;
  className?: string;
  mobileHidden?: boolean;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (row: T) => string;
  emptyMessage?: string;
  emptyContent?: ReactNode;
  className?: string;
  loading?: boolean;
  onRowClick?: (row: T) => void;
}


export function Table<T>({
  columns,
  data,
  keyExtractor,
  emptyMessage = "No records found",
  emptyContent,
  className,
  loading,
  onRowClick,
}: TableProps<T>) {
  const getCellValue = (row: T, column: Column<T>) => {
    if (column.render) return column.render(row);

    if(!column.key) return null;

    return String((row as Record<string, unknown>)[column.key as string] ?? "");
  };

  if (loading) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="space-y-3 animate-pulse">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-10 rounded-lg bg-gray-100" />
          ))}
        </div>
      </div>
    );
  }


  if (!data.length) {
    return emptyContent ? (
      <>{emptyContent}</>
    ) : (
      <div className="rounded-xl border border-dashed border-gray-200 p-10 text-center">
        <p className="text-sm text-gray-500">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className={cn("w-full", className)}>
      {/* Desktop Table */}
      <div className="hidden md:block overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-gray-50 z-10">
              <tr>
                {columns.map((column) => (
                  <th
                    key={String(column.key)}
                    className={cn(
                      "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500",
                      column.className,
                    )}
                  >
                    {column.header}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {data.map((row) => (
                <tr
                  key={keyExtractor(row)}
                  onClick={() => onRowClick?.(row)}
                  className={cn(
                    "border-t border-gray-100 transition-colors",
                    onRowClick && "cursor-pointer hover:bg-indigo-50/40",
                  )}
                >
                  {columns.map((column) => (
                    <td
                      key={String(column.key)}
                      className={cn(
                        "px-4 py-4 text-gray-700",
                        column.className,
                      )}
                    >
                      {getCellValue(row, column)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Card View */}
      <div className="space-y-4 md:hidden">
        {data.map((row) => (
          <div
            key={keyExtractor(row)}
            onClick={() => onRowClick?.(row)}
            className={cn(
              "rounded-xl border border-brand-500/10 bg-brand-50/20  p-4 ",
              onRowClick && "cursor-pointer",
            )}
          >
            <div className="space-y-3">
              {columns
                .filter((column) => !column.mobileHidden)
                .map((column) => (
                  <div
                    key={String(column.key)}
                    className="flex items-start justify-between gap-4 border-b border-brand-500/5 pb-2 last:border-b-0 last:pb-0"
                  >
                    <span className="text-xs font-medium uppercase text-gray-500 ">
                      {column.header}
                    </span>

                    <div className="text-right text-sm text-gray-800">
                      {getCellValue(row, column)}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
