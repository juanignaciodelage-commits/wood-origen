/**
 * Lectura de ficheros de tarifa subidos desde el Admin (JSON, CSV o Excel .xlsx) → filas.
 * La conversión de filas a productos está en application/purchasing/tariff-import.ts.
 */
import { AppError } from "../../domain/shared/errors";
import type { SheetData } from "../../application/purchasing/master-workbook";
import { matrixToRecords, parseCsv, type TariffRecord } from "../../application/purchasing/tariff-import";

export const MAX_TARIFF_BYTES = 8 * 1024 * 1024;

export async function readTariffFile(fileName: string, data: ArrayBuffer): Promise<TariffRecord[]> {
  if (data.byteLength > MAX_TARIFF_BYTES) throw new AppError("payload_too_large", "El archivo supera 8 MB");
  const ext = fileName.toLowerCase().split(".").pop();
  if (ext === "json") {
    let parsed: unknown;
    try {
      parsed = JSON.parse(new TextDecoder("utf-8").decode(data));
    } catch {
      throw new AppError("validation_error", "JSON inválido");
    }
    const rows = Array.isArray(parsed) ? parsed : (parsed as { products?: unknown })?.products;
    if (!Array.isArray(rows)) throw new AppError("validation_error", "El JSON debe ser una lista de filas o un export con la clave \"products\"");
    return rows as TariffRecord[];
  }
  if (ext === "csv" || ext === "txt") return matrixToRecords(parseCsv(new TextDecoder("utf-8").decode(data)));
  if (ext === "xlsx") {
    const { readSheet } = await import("read-excel-file/node");
    try {
      return matrixToRecords((await readSheet(Buffer.from(data))) as unknown[][]);
    } catch {
      throw new AppError("validation_error", "No se pudo leer el Excel (.xlsx). Comprueba que no esté protegido.");
    }
  }
  throw new AppError("unsupported_media", "Formato no soportado: usa .json, .csv o .xlsx");
}

/** Lee TODAS las hojas de un .xlsx/.xlsm (para inspeccionar el Excel maestro antes de importarlo). Solo lee celdas: las macros no se ejecutan. */
export async function readWorkbook(fileName: string, data: ArrayBuffer): Promise<SheetData[]> {
  if (data.byteLength > MAX_TARIFF_BYTES) throw new AppError("payload_too_large", "El archivo supera 8 MB");
  if (!/\.xls[xm]$/i.test(fileName)) throw new AppError("unsupported_media", "El Excel maestro debe ser un archivo .xlsx o .xlsm");
  const { default: readExcelFile } = await import("read-excel-file/node");
  try {
    const sheets = (await readExcelFile(Buffer.from(data))) as { sheet: string; data: unknown[][] }[];
    return sheets.map((s) => ({ sheet: s.sheet, data: s.data }));
  } catch {
    throw new AppError("validation_error", "No se pudo leer el Excel (.xlsx/.xlsm). Comprueba que no esté protegido ni dañado.");
  }
}