import { NextRequest, NextResponse } from "next/server";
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

    const fileName = "name" in file ? (file as File).name : "";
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

    // Dynamic import of pdf-parse to avoid top-level test runner / bundling issues
    const pdfParseModule = await import("pdf-parse");
    // Handle both default export and standard CommonJS export
    const pdfParse = (pdfParseModule.default || pdfParseModule) as (
      buf: Buffer
    ) => Promise<{ text: string; numpages: number }>;

    let parsedResult;
    try {
      parsedResult = await pdfParse(buffer);
    } catch (parseError) {
      console.error("PDF Parsing Failure:", parseError);
      return NextResponse.json(
        { error: "Corrupted or unreadable PDF document." },
        { status: 400 }
      );
    }

    const rawText = cleanExtractedText(parsedResult.text || "");
    const pageCount = parsedResult.numpages || 1;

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
