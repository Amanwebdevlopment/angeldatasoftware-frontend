export function todayIST() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export function monthStartIST() {
  const today = todayIST();
  return `${today.slice(0, 8)}01`;
}

export function downloadCsv(filename: string, header: string[], rows: Array<Array<string | number | null | undefined>>) {
  const lines = [
    header.join(','),
    ...rows.map((r) =>
      r
        .map((cell) => {
          const v = cell == null ? '' : String(cell);
          return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
        })
        .join(','),
    ),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const REPORT_SEGMENTS = [
  'NSECASH',
  'BSECASH',
  'NSEFUT',
  'NSEOPT',
  'BFO',
  'MCXFUT',
  'MCXOPT',
] as const;
