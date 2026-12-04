import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Validar que el ID tenga formato válido (evitar traversal attacks)
    if (!/^[a-zA-Z0-9_-]+$/.test(id)) {
      return NextResponse.json({ error: "Invalid media ID" }, { status: 400 });
    }

    // Buscar el archivo en el directorio de uploads
    const uploadsDir = path.join(process.cwd(), "data", "uploads");
    const files = await fs.readdir(uploadsDir);

    // Encontrar archivo que coincida con el ID al inicio del nombre
    const matchedFile = files.find((file) => file.startsWith(id));

    if (!matchedFile) {
      return NextResponse.json({ error: "Media not found" }, { status: 404 });
    }

    const filePath = path.join(uploadsDir, matchedFile);
    const fileContent = await fs.readFile(filePath);

    // Detectar MIME type basado en extensión
    const ext = path.extname(matchedFile).toLowerCase();
    let mimeType = "application/octet-stream";

    const mimeTypes: Record<string, string> = {
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".png": "image/png",
      ".gif": "image/gif",
      ".webp": "image/webp",
      ".svg": "image/svg+xml",
      ".pdf": "application/pdf",
    };

    if (ext in mimeTypes) {
      mimeType = mimeTypes[ext];
    }

    return new NextResponse(fileContent, {
      headers: {
        "Content-Type": mimeType,
        "Cache-Control": "public, max-age=31536000", // 1 año
      },
    });
  } catch (error) {
    console.error("Error serving media:", error);
    return NextResponse.json(
      { error: "Failed to serve media" },
      { status: 500 }
    );
  }
}
