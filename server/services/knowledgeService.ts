import { parseKnowledgeDocument } from "../utils/knowledgeParser";
import { parseKnowledgePdf } from "../utils/knowledgePdfParser";

import {
  createMany,
  deleteByDocumentId,
} from "../repositories/knowledgeRepository";

export const ingestKnowledgeDocuments = async () => {
  const hrmsChunks = await parseKnowledgeDocument();

  const handbookChunks = await parseKnowledgePdf();

  if (hrmsChunks.length === 0) {
    throw new Error("HRMS knowledge document did not produce any chunks");
  }

  if (handbookChunks.length === 0) {
    throw new Error("Employee handbook did not produce any chunks");
  }

  /*
   * Replace existing chunks for each knowledge source.
   */
  await deleteByDocumentId("hrms-knowledge-base");
  await deleteByDocumentId("employee-handbook");

  /*
   * Save both knowledge sources.
   */
  const savedHrmsChunks = await createMany(hrmsChunks);
  const savedHandbookChunks = await createMany(handbookChunks);
  const totalChunks = savedHrmsChunks.length + savedHandbookChunks.length;

  console.info(
    `Knowledge ingestion completed. HRMS: ${savedHrmsChunks.length} chunks, Handbook: ${savedHandbookChunks.length} chunks, Total: ${totalChunks} chunks.`,
  );

  return {
    documents: [
      {
        documentId: "hrms-knowledge-base",
        sourceType: "hrms_documentation",
        totalChunks: savedHrmsChunks.length,
      },
      {
        documentId: "employee-handbook",
        sourceType: "employee_handbook",
        totalChunks: savedHandbookChunks.length,
      },
    ],
    totalChunks,
  };
};
