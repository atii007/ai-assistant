import KnowledgeDocument, { IKnowledgeDocument } from "../models/KnowledgeDocument";

export const createKnowledgeDocument = async (
  doc: Partial<IKnowledgeDocument>,
): Promise<IKnowledgeDocument> => {
  const document = await KnowledgeDocument.create(doc);
  return document as IKnowledgeDocument;
};

export const findKnowledgeDocumentByDocumentIdAndWorkspaceId = async (
  documentId: string,
  workspaceId: string,
): Promise<IKnowledgeDocument | null> => {
  return await KnowledgeDocument.findOne({ documentId, workspaceId });
};

export const findKnowledgeDocumentsByWorkspaceId = async (
  workspaceId: string,
): Promise<IKnowledgeDocument[]> => {
  return await KnowledgeDocument.find({ workspaceId }).sort({ createdAt: -1 });
};

export const deleteKnowledgeDocumentByDocumentIdAndWorkspaceId = async (
  documentId: string,
  workspaceId: string,
): Promise<boolean> => {
  const result = await KnowledgeDocument.deleteOne({ documentId, workspaceId });
  return result.deletedCount > 0;
};

export const updateKnowledgeDocumentStatus = async (
  documentId: string,
  workspaceId: string,
  updates: Partial<IKnowledgeDocument>,
): Promise<IKnowledgeDocument | null> => {
  return await KnowledgeDocument.findOneAndUpdate(
    { documentId, workspaceId },
    { $set: updates },
    { new: true },
  );
};
