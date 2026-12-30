
import pdfParse from "pdf-parse/lib/pdf-parse.js";
import mammoth from "mammoth";

const MAX_EXTRACTED_CHARACTERS = 1_000_000;

export interface ExtractedContract {
  text: string;
  pageCount: number | null;
}

export async function extractContractText(
  buffer: Buffer,
  fileType: string
): Promise<ExtractedContract> {
  let extractedText = "";
  let pageCount: number | null = null;

  // Extract text from PDF
  if (fileType === "application/pdf") {
    const result = await pdfParse(buffer);

    extractedText = result.text;
    pageCount = result.numpages;
  }

  // Extract text from DOCX
  else if (
    fileType ===
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    const result = await mammoth.extractRawText({ buffer });

    extractedText = result.value;
  } else {
    throw new Error("Unsupported document format");
  }

  // Clean extracted text
  extractedText = extractedText
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  if (!extractedText) {
    throw new Error("No readable text found in the document");
  }

  if (extractedText.length > MAX_EXTRACTED_CHARACTERS) {
    throw new Error("Extracted document is too large to process");
  }

  return {
    text: extractedText,
    pageCount,
  };
}
