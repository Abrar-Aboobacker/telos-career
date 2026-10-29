/* eslint-disable no-control-regex */
/**
 * Normalizes text extracted from PDF documents:
 * - Removes non-printable / control ASCII characters (retaining standard newlines and tabs)
 * - Normalizes excessive horizontal whitespace while preserving paragraph/line breaks
 * - Collapses excessive consecutive newlines (more than 2) to maintain structure
 */
export function cleanExtractedText(raw: string): string {
  if (!raw) return "";

  return (
    raw
      // Remove null bytes and non-printable control characters except \n, \r, \t
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F]/g, "")
      // Normalize Windows \r\n and old Mac \r to standard \n
      .replace(/\r\n/g, "\n")
      .replace(/\r/g, "\n")
      // Normalize multiple horizontal tabs and spaces to a single space
      .replace(/[^\S\n]+/g, " ")
      // Trim spaces at the start and end of individual lines
      .split("\n")
      .map((line) => line.trim())
      .join("\n")
      // Collapse 3 or more consecutive newlines down to 2
      .replace(/\n{3,}/g, "\n\n")
      .trim()
  );
}

export default cleanExtractedText;
