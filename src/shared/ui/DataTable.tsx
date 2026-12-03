'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import './ui.css';

export type Column<T> = {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
};

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

export function DataTable<T>({
  columns,
  rows,
  emptyText = 'No records found',
  pageSizeOptions = PAGE_SIZE_OPTIONS,
  defaultPageSize = 10,
  showPagination = true,
}: {
  columns: Column<T>[];
  rows: T[];
  emptyText?: string;
  pageSizeOptions?: number[];
  defaultPageSize?: number;
  showPagination?: boolean;
}) {
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [rows, pageSize]);

  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages);

  const pagedRows = useMemo(() => {
    if (!showPagination) return rows;
    const start = (currentPage - 1) * pageSize;
    return rows.slice(start, start + pageSize);
  }, [rows, currentPage, pageSize, showPagination]);

  const from = total === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const to = Math.min(currentPage * pageSize, total);

  const pageNumbers = useMemo(() => {
    const maxButtons = 5;
    let start = Math.max(1, currentPage - Math.floor(maxButtons / 2));
    let end = Math.min(totalPages, start + maxButtons - 1);
    start = Math.max(1, end - maxButtons + 1);
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }, [currentPage, totalPages]);

  if (!rows.length) {
    return <div className="ui-card ui-empty">{emptyText}</div>;
  }

  return (
    <div className="ui-table-panel">
      {showPagination ? (
        <div className="ui-table-toolbar">
          <label className="ui-page-size">
            Show
            <select
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
            >
              {pageSizeOptions.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
            entries
          </label>
          <div className="ui-table-info">
            Showing {from} to {to} of {total} entries
          </div>
        </div>
      ) : null}

      <div className="ui-table-wrap">
        <table className="ui-table">
          <thead>
            <tr>
              <th className="ui-row-no">#</th>
              {columns.map((col) => (
                <th key={col.key}>{col.header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pagedRows.map((row, idx) => {
              const rowNo = (currentPage - 1) * pageSize + idx + 1;
              return (
                <tr key={idx}>
                  <td className="ui-row-no">{rowNo}</td>
                  {columns.map((col) => (
                    <td key={col.key}>{col.render(row)}</td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showPagination ? (
        <div className="ui-pagination">
          <button
            type="button"
            className="ui-page-btn"
            disabled={currentPage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            <ChevronLeft size={14} />
            Previous
          </button>

          <div className="ui-page-numbers">
            {pageNumbers.map((num) => (
              <button
                key={num}
                type="button"
                className={`ui-page-num ${num === currentPage ? 'active' : ''}`}
                onClick={() => setPage(num)}
              >
                {num}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="ui-page-btn"
            disabled={currentPage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
            <ChevronRight size={14} />
          </button>
        </div>
      ) : null}
    </div>
  );
}
