// lib/csv.ts
// Génération de CSV en UTF-8 avec BOM, pour un affichage correct des accents dans Excel.

const BOM = "\uFEFF";

export function toCSV(headers: string[], rows: (string | number)[][]): string {
  const escapeCell = (cell: string | number) => {
    const str = String(cell ?? "");
    if (str.includes(";") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const headerLine = headers.map(escapeCell).join(";");
  const lines = rows.map((row) => row.map(escapeCell).join(";"));

  return BOM + [headerLine, ...lines].join("\n");
}

export function csvResponse(filename: string, csvContent: string): Response {
  return new Response(csvContent, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
