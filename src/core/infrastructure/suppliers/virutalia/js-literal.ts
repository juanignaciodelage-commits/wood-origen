/**
 * Lector SEGURO de literales JavaScript (arrays/objetos/cadenas/números/booleanos/null).
 * Algunas webs incrustan sus datos como `const productData = [{id:"1", price: 2.5}]` (claves sin comillas, no es JSON).
 * Aquí NO se ejecuta código: es un parser pequeño que rechaza cualquier otra construcción.
 */

class Reader {
  i = 0;
  constructor(readonly s: string) {}

  ws() {
    for (;;) {
      const c = this.s[this.i];
      if (c === " " || c === "\n" || c === "\r" || c === "\t" || c === "\uFEFF") this.i++;
      else if (c === "/" && this.s[this.i + 1] === "/") while (this.i < this.s.length && this.s[this.i] !== "\n") this.i++;
      else if (c === "/" && this.s[this.i + 1] === "*") {
        const end = this.s.indexOf("*/", this.i + 2);
        this.i = end < 0 ? this.s.length : end + 2;
      } else return;
    }
  }

  fail(msg: string): never {
    throw new Error(`Literal JS no válido (${msg}) en la posición ${this.i}`);
  }

  value(depth = 0): unknown {
    if (depth > 20) this.fail("anidación excesiva");
    this.ws();
    const c = this.s[this.i];
    if (c === "[") return this.array(depth);
    if (c === "{") return this.object(depth);
    if (c === '"' || c === "'") return this.string();
    if (c === "-" || (c >= "0" && c <= "9")) return this.number();
    const word = /^[A-Za-z_$][\w$]*/.exec(this.s.slice(this.i, this.i + 12))?.[0];
    if (word === "true" || word === "false" || word === "null" || word === "undefined") {
      this.i += word.length;
      return word === "true" ? true : word === "false" ? false : null;
    }
    return this.fail("valor inesperado");
  }

  array(depth: number): unknown[] {
    const out: unknown[] = [];
    this.i++;
    for (;;) {
      this.ws();
      if (this.s[this.i] === "]") {
        this.i++;
        return out;
      }
      out.push(this.value(depth + 1));
      this.ws();
      if (this.s[this.i] === ",") this.i++;
      else if (this.s[this.i] !== "]") this.fail("se esperaba , o ]");
    }
  }

  object(depth: number): Record<string, unknown> {
    const out: Record<string, unknown> = {};
    this.i++;
    for (;;) {
      this.ws();
      if (this.s[this.i] === "}") {
        this.i++;
        return out;
      }
      let key: string;
      const c = this.s[this.i];
      if (c === '"' || c === "'") key = this.string();
      else {
        const m = /^[A-Za-z_$][\w$]*/.exec(this.s.slice(this.i, this.i + 80));
        if (!m) return this.fail("clave inesperada");
        key = m[0];
        this.i += key.length;
      }
      this.ws();
      if (this.s[this.i] !== ":") this.fail("se esperaba :");
      this.i++;
      if (key !== "__proto__" && key !== "constructor" && key !== "prototype") out[key] = this.value(depth + 1);
      else this.value(depth + 1);
      this.ws();
      if (this.s[this.i] === ",") this.i++;
      else if (this.s[this.i] !== "}") this.fail("se esperaba , o }");
    }
  }

  string(): string {
    const q = this.s[this.i++];
    let out = "";
    for (;;) {
      const c = this.s[this.i++];
      if (c === undefined) return this.fail("cadena sin cerrar");
      if (c === q) return out;
      if (c === "\\") {
        const n = this.s[this.i++];
        if (n === "n") out += "\n";
        else if (n === "t") out += "\t";
        else if (n === "r") out += "\r";
        else if (n === "u") {
          const hex = this.s.slice(this.i, this.i + 4);
          if (!/^[0-9a-fA-F]{4}$/.test(hex)) this.fail("escape \\u");
          out += String.fromCharCode(parseInt(hex, 16));
          this.i += 4;
        } else if (n === "x") {
          out += String.fromCharCode(parseInt(this.s.slice(this.i, this.i + 2), 16));
          this.i += 2;
        } else out += n;
      } else out += c;
    }
  }

  number(): number {
    const m = /^-?\d+(\.\d+)?([eE][+-]?\d+)?/.exec(this.s.slice(this.i));
    if (!m) return this.fail("número");
    this.i += m[0].length;
    return Number(m[0]);
  }
}

export function parseJsLiteral(text: string): unknown {
  const r = new Reader(text);
  const v = r.value();
  r.ws();
  return v;
}

/** Extrae el literal asignado a `name` (`name = [...]`) desde el texto de un script. Devuelve todas las apariciones, en orden. */
export function extractAssignedLiterals(source: string, name: string): unknown[] {
  const out: unknown[] = [];
  const re = new RegExp(`\\b${name}\\s*=\\s*(?=[\\[{])`, "g");
  let m: RegExpExecArray | null;
  while ((m = re.exec(source))) {
    const r = new Reader(source);
    r.i = m.index + m[0].length;
    try {
      out.push(r.value());
    } catch {
      /* literal no interpretable: se ignora esa aparición */
    }
    re.lastIndex = r.i;
  }
  return out;
}
