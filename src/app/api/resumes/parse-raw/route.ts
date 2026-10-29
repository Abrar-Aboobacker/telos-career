import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";

import { cleanExtractedText } from "@/shared/lib/clean-text";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof Blob)) {
      return NextResponse.json(
        { error: "No PDF file provided in request (field: 'file')" },
        { status: 400 }
      );
    }

    const fileName = "name" in file ? (file).name : "";
    const fileType = file.type;

    const isPdf =
      fileType === "application/pdf" ||
      fileName.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      return NextResponse.json(
        { error: "Invalid file format. Only PDF files are supported." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "File size exceeds 5MB limit" },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Dynamic import to support pdf-parse v2 and inlined data worker
    const [pdfModule, workerModule] = await Promise.all([
      import("pdf-parse"),
      import("pdf-parse/worker").catch(() => null),
    ]);

    let rawExtracted = "";
    let pageCount = 1;

    try {
      const mod = pdfModule as Record<string, unknown>;
      if (typeof mod.PDFParse === "function") {
        const PDFParseClass = mod.PDFParse as {
          new (opts: { data: Buffer }): {
            getText: () => Promise<{ text?: string; total?: number }>;
            destroy: () => Promise<void>;
          };
          setWorker: (workerSrc: string) => void;
        };

        if (workerModule && typeof workerModule.getData === "function") {
          PDFParseClass.setWorker(workerModule.getData());
        }

        const parser = new PDFParseClass({ data: buffer });
        const textResult = await parser.getText();
        rawExtracted = textResult.text || "";
        pageCount = textResult.total || 1;
        await parser.destroy();
      } else {
        const parseFn = (mod.default || mod) as (
          buf: Buffer
        ) => Promise<{ text: string; numpages: number }>;
        const parsed = await parseFn(buffer);
        rawExtracted = parsed.text || "";
        pageCount = parsed.numpages || 1;
      }
    } catch (parseError: unknown) {
      console.error("PDF Parsing Failure:", parseError);
      const errMsg =
        parseError instanceof Error ? parseError.message.toLowerCase() : "";
      const errName =
        parseError instanceof Error ? parseError.name : "";

      if (errName === "PasswordException" || errMsg.includes("password")) {
        return NextResponse.json(
          { error: "Password-protected PDF files are not supported." },
          { status: 400 }
        );
      }

      return NextResponse.json(
        { error: "Corrupted or unreadable PDF document." },
        { status: 400 }
      );
    }

    const rawText = cleanExtractedText(rawExtracted);

    if (!rawText || rawText.length === 0) {
      return NextResponse.json(
        { error: "No readable text found in PDF (scanned or image-only document)." },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        rawText,
        pageCount,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in parse-raw handler:", error);
    return NextResponse.json(
      { error: "Internal server error occurred while processing PDF." },
      { status: 500 }
    );
  }
}
