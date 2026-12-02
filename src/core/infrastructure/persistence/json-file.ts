import { promises as fs } from "node:fs";
import path from "node:path";

/**
 * Archivo JSON con exclusión mutua y escritura atómica (tmp + rename).
 * Pensado como adaptador de desarrollo/instalaciones pequeñas de un solo proceso;
 * en producción se sustituye por un adaptador de base de datos tras los mismos puertos.
 */
export class JsonFile<T> {
  private queue: Promise<unknown> = Promise.resolve();

  constructor(
    private readonly file: string,
    private readonly initial: () => T,
  ) {}

  async read(): Promise<T> {
    try {
      return JSON.parse(await fs.readFile(this.file, "utf8")) as T;
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === "ENOENT") return this.initial();
      throw e;
    }
  }

  /** Lee, aplica `fn` y escribe el resultado bajo un candado. */
  transaction<R>(fn: (current: T) => { next: T; result: R }): Promise<R> {
    const run = async () => {
      const current = await this.read();
      const { next, result } = fn(current);
      await fs.mkdir(path.dirname(this.file), { recursive: true });
      const tmp = `${this.file}.${process.pid}.tmp`;
      await fs.writeFile(tmp, JSON.stringify(next, null, 2), "utf8");
      await fs.rename(tmp, this.file);
      return result;
    };
    const p = this.queue.then(run, run);
    this.queue = p.catch(() => undefined);
    return p;
  }

  async exists(): Promise<boolean> {
    try {
      await fs.access(this.file);
      return true;
    } catch {
      return false;
    }
  }
}
