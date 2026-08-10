import fs from "fs/promises";
import path from "path";

export interface ParsedKnowledgeChunk {
  documentId: string;
  sourceType: "hrms_documentation" | "employee_handbook";
  title: string;
  content: string;
  section: string;
  subsection?: string;
  chunkIndex: number;
}

const KNOWLEDGE_DIRECTORY = path.join(process.cwd(), "knowledge");

const DOCUMENT_FILE_NAME = "HRMS-AI-KNOWLEDGE-BASE.md";

const getHeadingLevel = (line: string): number | null => {
  const match = line.match(/^(#{1,6})\s+/);

  return match ? match[1].length : null;
};

const getHeadingText = (line: string): string => {
  return line.replace(/^#{1,6}\s+/, "").trim();
};

export const parseKnowledgeDocument = async (): Promise<
  ParsedKnowledgeChunk[]
> => {
  const filePath = path.join(KNOWLEDGE_DIRECTORY, DOCUMENT_FILE_NAME);

  const document = await fs.readFile(filePath, "utf-8");

  const lines = document.split(/\r?\n/);

  const chunks: ParsedKnowledgeChunk[] = [];

  let section = "";
  let subsection: string | undefined;

  let contentLines: string[] = [];
  let chunkIndex = 0;

  const flushContent = () => {
    const content = contentLines.join("\n").trim();

    if (!content) {
      contentLines = [];
      return;
    }

    chunks.push({
      documentId: "hrms-knowledge-base",
      sourceType: "hrms_documentation",

      title: subsection || section,
      content,

      section,
      subsection,

      chunkIndex,
    });

    chunkIndex += 1;
    contentLines = [];
  };

  for (const line of lines) {
    const headingLevel = getHeadingLevel(line);

    if (!headingLevel) {
      contentLines.push(line);
      continue;
    }

    flushContent();

    const heading = getHeadingText(line);

    if (headingLevel === 1) {
      section = heading;
      subsection = undefined;
    }

    if (headingLevel === 2) {
      subsection = heading;
    }
  }

  flushContent();

  return chunks;
};
