import { NextRequest } from "next/server";
import { searchKnowledgeController } from "@/server/controllers/searchController";

export async function POST(request: NextRequest) {
  return searchKnowledgeController(request);
}
