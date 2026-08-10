import { parseKnowledgePdf } from "@/server/utils/knowledgePdfParser";

const run = async () => {
  const chunks = await parseKnowledgePdf();

  console.log(`Total chunks: ${chunks.length}`);

  const leaveChunks = chunks.filter(
    (chunk) =>
      chunk.section.includes("Leave Policy") ||
      chunk.title.toLowerCase().includes("leave"),
  );

  leaveChunks.forEach((chunk) => {
    console.log("\n==============================");
    console.log(`Chunk ${chunk.chunkIndex}`);
    console.log("==============================");
    console.log(chunk);
  });
};

run().catch((error) => {
  console.error("PDF parsing failed:", error);
  process.exit(1);
});
