import { randomUUID } from "crypto";

const TEMPORARY_USER_ID = randomUUID();

export const getTemporaryUserId = (): string => {
  return TEMPORARY_USER_ID;
};
