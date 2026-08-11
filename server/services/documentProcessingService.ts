import { PDFParse } from "pdf-parse";

export interface ExtractedKnowledgeChunk {
  title: string;
  section: string;
  subsection?: string;
  content: string;
  chunkIndex: number;
}

const MAX_CHUNK_LENGTH = 2000;
const MIN_CHUNK_LENGTH = 20;

const cleanLine = (line: string): string => {
  return line
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim();
};

const isPageMarker = (line: string): boolean => {
  return /^--\s*\d+\s+of\s+\d+\s*--$/i.test(line) || /^Page\s+\d+(\s+of\s+\d+)?$/i.test(line);
};

const isHeaderOrFooter = (line: string): boolean => {
  return (
    line === "AllZone Technologies©" ||
    line === "Confidential" ||
    line === "HR-EH-001" ||
    /^Version\s+/i.test(line)
  );
};

const isMainSection = (line: string): boolean => {
  return /^\d+\s+/.test(line) || /^SECTION\s+\d+/i.test(line);
};

const isSubsection = (line: string): boolean => {
  return /^\d+\.\d+(?:\.\d+)*\s+/.test(line);
};

const getHeadingText = (line: string): string => {
  return line.replace(/^(?:\d+(?:\.\d+)*|SECTION\s+\d+)\s*/i, "").trim();
};

/**
 * Split large text block into chunks bounded by maxChunkSize
 */
const splitLargeContent = (
  content: string,
  maxChunkSize = MAX_CHUNK_LENGTH,
): string[] => {
  if (content.length <= maxChunkSize) {
    return [content];
  }

  // Split into paragraphs (or single lines if paragraphs are sparse)
  let blocks = content
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  // If there are no double newlines, split by single line breaks
  if (blocks.length <= 1) {
    blocks = content
      .split(/\n/)
      .map((b) => b.trim())
      .filter(Boolean);
  }

  const chunks: string[] = [];
  let current = "";

  for (const block of blocks) {
    if (!current) {
      current = block;
      continue;
    }

    if (current.length + block.length + 2 <= maxChunkSize) {
      current += `\n\n${block}`;
    } else {
      chunks.push(current);
      current = block;
    }
  }

  if (current) {
    chunks.push(current);
  }

  return chunks;
};

/**
 * Process Markdown buffer into normalized chunks based on heading structure
 */
const parseMarkdownContent = (
  contentStr: string,
  docTitle: string,
): ExtractedKnowledgeChunk[] => {
  const lines = contentStr.split(/\r?\n/);
  const rawChunks: { title: string; section: string; subsection?: string; content: string }[] = [];

  let section = docTitle;
  let subsection: string | undefined = undefined;
  let currentLines: string[] = [];

  const getHeadingLevel = (line: string): number | null => {
    const match = line.match(/^(#{1,6})\s+/);
    return match ? match[1].length : null;
  };

  const getHeadingText = (line: string): string => {
    return line.replace(/^#{1,6}\s+/, "").trim();
  };

  const flush = () => {
    const text = currentLines.join("\n").trim();
    if (text) {
      const subChunks = splitLargeContent(text);
      for (const chunkText of subChunks) {
        if (chunkText.length >= MIN_CHUNK_LENGTH) {
          rawChunks.push({
            title: subsection || section,
            section,
            subsection,
            content: chunkText,
          });
        }
      }
    }
    currentLines = [];
  };

  for (const line of lines) {
    const level = getHeadingLevel(line);
    if (!level) {
      currentLines.push(line);
      continue;
    }

    flush();
    const heading = getHeadingText(line);

    if (level === 1) {
      section = heading;
      subsection = undefined;
    } else {
      subsection = heading;
    }
  }

  flush();

  return rawChunks.map((chunk, index) => ({
    ...chunk,
    chunkIndex: index,
  }));
};

interface PdfSectionBlock {
  section: string;
  subsection?: string;
  title: string;
  contentLines: string[];
}

/**
 * Process PDF buffer into normalized chunks using section detection and chunk splitting
 */
const parsePdfContent = async (
  fileBuffer: Buffer,
  docTitle: string,
): Promise<ExtractedKnowledgeChunk[]> => {
  const parser = new PDFParse({ data: fileBuffer });
  try {
    const pdfData = await parser.getText();
    const rawLines = pdfData.text.split(/\r?\n/);

    const lines = rawLines
      .map(cleanLine)
      .filter(Boolean)
      .filter((line) => !isPageMarker(line))
      .filter((line) => !isHeaderOrFooter(line));

    const sectionBlocks: PdfSectionBlock[] = [];
    let currentSection = docTitle;
    let currentSubsection: string | undefined = undefined;
    let currentTitle = docTitle;
    let currentContent: string[] = [];

    const flush = () => {
      if (currentContent.length > 0) {
        sectionBlocks.push({
          section: currentSection,
          subsection: currentSubsection,
          title: currentTitle,
          contentLines: [...currentContent],
        });
        currentContent = [];
      }
    };

    let foundFirstSection = false;

    for (const line of lines) {
      if (isSubsection(line)) {
        flush();
        currentSubsection = line;
        currentTitle = getHeadingText(line) || line;
        foundFirstSection = true;
        continue;
      }

      if (isMainSection(line)) {
        flush();
        currentSection = line;
        currentSubsection = undefined;
        currentTitle = getHeadingText(line) || line;
        foundFirstSection = true;
        continue;
      }

      currentContent.push(line);
    }

    flush();

    const rawChunks: { title: string; section: string; subsection?: string; content: string }[] = [];

    for (const block of sectionBlocks) {
      const contentText = block.contentLines.join("\n").trim();
      if (!contentText) continue;

      const subChunks = splitLargeContent(contentText);

      for (const chunkText of subChunks) {
        if (chunkText.length >= MIN_CHUNK_LENGTH) {
          rawChunks.push({
            title: block.title,
            section: block.section,
            subsection: block.subsection,
            content: chunkText,
          });
        }
      }
    }

    return rawChunks.map((chunk, index) => ({
      ...chunk,
      chunkIndex: index,
    }));
  } finally {
    await parser.destroy();
  }
};

/**
 * Process Plain Text buffer into normalized chunks
 */
const parseTextContent = (
  contentStr: string,
  docTitle: string,
): ExtractedKnowledgeChunk[] => {
  const subChunks = splitLargeContent(contentStr);

  return subChunks
    .filter((c) => c.length >= MIN_CHUNK_LENGTH)
    .map((chunkText, index) => ({
      title: docTitle,
      section: docTitle,
      content: chunkText,
      chunkIndex: index,
    }));
};

/**
 * Main entry point for document processing
 */
export const processDocumentFile = async (
  fileBuffer: Buffer,
  fileName: string,
  fileType: "pdf" | "markdown" | "text",
): Promise<ExtractedKnowledgeChunk[]> => {
  const docTitle = fileName.replace(/\.[^/.]+$/, "");

  if (fileType === "pdf") {
    return await parsePdfContent(fileBuffer, docTitle);
  }

  const contentStr = fileBuffer.toString("utf-8");

  if (fileType === "markdown") {
    return parseMarkdownContent(contentStr, docTitle);
  }

  return parseTextContent(contentStr, docTitle);
};
