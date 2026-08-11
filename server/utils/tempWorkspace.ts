const DEFAULT_WORKSPACE_ID = "workspace-default-001";

export const getTemporaryWorkspaceId = (): string => {
  return process.env.TEMP_WORKSPACE_ID || DEFAULT_WORKSPACE_ID;
};
