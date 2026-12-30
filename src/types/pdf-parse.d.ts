
declare module "pdf-parse/lib/pdf-parse.js" {
  interface PDFParseResult {
    text: string;
    numpages: number;
  }

  function pdfParse(
    dataBuffer: Buffer
  ): Promise<PDFParseResult>;

  export default pdfParse;
}
