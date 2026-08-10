import fs from "fs/promises";
import path from "path";
import { PDFParse } from "pdf-parse";
import type { ParsedKnowledgeChunk } from "./knowledgeParser";

const KNOWLEDGE_DIRECTORY = path.join(process.cwd(), "knowledge");

const DOCUMENT_FILE_NAME = "Employee_Handbook.pdf";

const DOCUMENT_ID = "employee-handbook";
const SOURCE_TYPE = "employee_handbook";

const MAX_CHUNK_LENGTH = 2500;

interface HandbookSection {
  section: string;
  subsection?: string;
  title: string;
  content: string[];
}

const isMainSection = (line: string): boolean => {
  return /^\d+\s+/.test(line);
};

const isSubsection = (line: string): boolean => {
  return /^\d+\.\d+(?:\.\d+)*\s+/.test(line);
};

const getHeadingNumber = (line: string): string | null => {
  const match = line.match(/^(\d+(?:\.\d+)*)\s+/);

  return match ? match[1] : null;
};

const getHeadingText = (line: string): string => {
  return line.replace(/^\d+(?:\.\d+)*\s+/, "").trim();
};

const isPageMarker = (line: string): boolean => {
  return /^--\s*\d+\s+of\s+\d+\s*--$/i.test(line);
};

const isHeaderOrFooter = (line: string): boolean => {
  return (
    line === "AllZone Technologies©" ||
    line === "Confidential" ||
    line === "HR-EH-001" ||
    /^Version\s+/i.test(line)
  );
};

const isTableOfContentsLine = (line: string): boolean => {
  return /^\d+(?:\.\d+)*\s+.+\s+\d+$/.test(line);
};

const cleanLine = (line: string): string => {
  return line
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim();
};

const splitLargeContent = (content: string): string[] => {
  if (content.length <= MAX_CHUNK_LENGTH) {
    return [content];
  }

  const paragraphs = content
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let current = "";

  for (const paragraph of paragraphs) {
    if (!current) {
      current = paragraph;
      continue;
    }

    if (current.length + paragraph.length + 2 <= MAX_CHUNK_LENGTH) {
      current += `\n\n${paragraph}`;
    } else {
      chunks.push(current);
      current = paragraph;
    }
  }

  if (current) {
    chunks.push(current);
  }

  return chunks;
};

export const parseKnowledgePdf = async (): Promise<ParsedKnowledgeChunk[]> => {
  const filePath = path.join(KNOWLEDGE_DIRECTORY, DOCUMENT_FILE_NAME);

  const fileBuffer = await fs.readFile(filePath);

  const parser = new PDFParse({
    data: fileBuffer,
  });

  try {
    const pdfData = await parser.getText();

    const rawLines = pdfData.text.split(/\r?\n/);

    const lines = rawLines
      .map(cleanLine)
      .filter(Boolean)
      .filter((line) => !isPageMarker(line))
      .filter((line) => !isHeaderOrFooter(line));

    const sections: HandbookSection[] = [];

    let currentSection = "";
    let currentSubsection: string | undefined;
    let currentTitle = "";
    let currentContent: string[] = [];

    let tableOfContents = true;

    const flushSection = () => {
      if (!currentTitle || currentContent.length === 0) {
        currentContent = [];
        return;
      }

      sections.push({
        section: currentSection,
        subsection: currentSubsection,
        title: currentTitle,
        content: [...currentContent],
      });

      currentContent = [];
    };

    for (const line of lines) {
      /*
       * The handbook starts with a table of contents.
       * Stop ignoring TOC entries once we reach the
       * first real section content.
       */
      if (tableOfContents) {
        if (line === "1 Company Overview") {
          tableOfContents = false;
        } else {
          continue;
        }
      }

      if (isSubsection(line)) {
        const headingNumber = getHeadingNumber(line);

        if (headingNumber) {
          flushSection();

          currentSubsection = line;
          currentTitle = getHeadingText(line);
        }

        continue;
      }

      if (isMainSection(line)) {
        flushSection();

        currentSection = line;
        currentSubsection = undefined;
        currentTitle = getHeadingText(line);

        continue;
      }

      /*
       * Ignore remaining TOC-style lines that may appear
       * before actual content.
       */
      if (isTableOfContentsLine(line)) {
        continue;
      }

      currentContent.push(line);
    }

    flushSection();

    const chunks: ParsedKnowledgeChunk[] = [];

    let chunkIndex = 0;

    for (const section of sections) {
      const content = section.content.join("\n").trim();

      if (!content) {
        continue;
      }

      const contentChunks = splitLargeContent(content);

      for (const contentChunk of contentChunks) {
        chunks.push({
          documentId: DOCUMENT_ID,
          sourceType: SOURCE_TYPE,

          title: section.title,
          content: contentChunk,

          section: section.section,
          subsection: section.subsection,

          chunkIndex,
        });

        chunkIndex += 1;
      }
    }

    return chunks;
  } finally {
    await parser.destroy();
  }
};
