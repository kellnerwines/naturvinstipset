"use client";

/** Laddar ner en tabell som CSV med semikolon och decimalkomma, så att den öppnas rätt i svenska Excel. */
export function toCsv(rows: (string | number | undefined)[][]): string {
  const cell = (v: string | number | undefined) => {
    const s = typeof v === "number" ? String(v).replace(".", ",") : (v ?? "");
    return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return "﻿" + rows.map((r) => r.map(cell).join(";")).join("\r\n");
}

export function download(filename: string, rows: (string | number | undefined)[][]) {
  const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function CsvButton({ filename, rows, label = "Ladda ner som CSV" }: { filename: string; rows: (string | number | undefined)[][]; label?: string }) {
  return (
    <button type="button" onClick={() => download(filename, rows)} className="mt-3 text-sm font-bold underline underline-offset-2 decoration-2 text-[var(--ink)] hover:text-[var(--accent)]">
      {label}
    </button>
  );
}
