import { promises as fs } from "node:fs";
import path from "node:path";
import type { MediaStorage } from "../../application/ports";

const SAFE_NAME = /^[a-zA-Z0-9_-]+\.[a-z0-9]+$/;

export class LocalMediaStorage implements MediaStorage {
  constructor(private readonly dir: string) {}

  private resolve(filename: string) {
    if (!SAFE_NAME.test(filename)) throw new Error("Nombre de archivo inválido");
    return path.join(this.dir, filename);
  }

  async put(filename: string, bytes: Uint8Array) {
    await fs.mkdir(this.dir, { recursive: true });
    await fs.writeFile(this.resolve(filename), bytes);
  }

  async read(filename: string) {
    try {
      return new Uint8Array(await fs.readFile(this.resolve(filename)));
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw e;
    }
  }

  async remove(filename: string) {
    await fs.rm(this.resolve(filename), { force: true });
  }
}
