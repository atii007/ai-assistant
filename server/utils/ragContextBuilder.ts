import type { SearchResult } from "../repositories/searchRepository";

export const buildKnowledgeContext = (results: SearchResult[]): string => {
  return results
    .map((result, index) => {
      return [
        `Source ${index + 1}`,
        `Title: ${result.title}`,
        `Section: ${result.section}`,
        result.subsection ? `Subsection: ${result.subsection}` : "",
        `Content:\n${result.content}`,
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n\n---\n\n");
};
