export type CsvCell = string | number | null | undefined;

export function toCsv(rows: readonly (readonly CsvCell[])[]): string {
  const escape = (value: CsvCell): string => {
    if (typeof value === 'number' && !Number.isFinite(value)) throw new Error('Angka CSV tidak valid.');
    let text = value == null ? '' : String(value);
    if (typeof value === 'string' && /^\s*[=+\-@]/.test(text)) text = `'${text}`;
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  return '\uFEFF' + rows.map((row) => row.map(escape).join(',')).join('\r\n');
}
