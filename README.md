# Universal AI Assistant — Knowledge & Intelligence Assistant

The **Universal AI Assistant** is an enterprise-grade, RAG-powered (Retrieval-Augmented Generation) knowledge platform. It allows any organization — including **IT software companies, car dealerships, healthcare institutions, retail brands, corporate operations, and HR teams** — to transform static manuals and documentation into an interactive, zero-hallucination conversational assistant.

---

## 🌟 Key Features

- **100% Grounded Answers:** Strictly derived from uploaded company documents with zero guesswork.
- **Universal Multi-Industry Support:** Pre-configured for IT technical docs, automotive dealership specs, corporate SOPs, and handbooks.
- **Full Source Attribution:** Clickable source cards displaying document titles, section headings, confidence scores, and raw snippets.
- **Smart Document Ingestion:** Drag-and-Drop support for PDF, Markdown, and TXT files with automated header/footer cleanup.
- **Multi-Session Chat:** Thread navigation, auto-generated titles, and context memory across up to 20 conversation turns.
- **Workspace Data Isolation:** Multi-tenant vector search indexing via MongoDB Atlas.

---

## 🚀 Technical Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling:** Vanilla CSS & Tailwind CSS
- **Database:** MongoDB Atlas (Mongoose ODM + `$vectorSearch`)
- **AI Models:** Google Gemini (`gemini-3.6-flash` for LLM, `gemini-embedding-2` for 768-dim embeddings)

---

## 💻 Getting Started

First, set up your `.env.local` environment variables:

```env
MONGODB_URI=mongodb+srv://...
GEMINI_API_KEY=your_gemini_api_key
```

Run the development server:

```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

---

## 📄 Documentation

For full product architecture, use cases, and RAG pipeline details, see [PRODUCT_DOCUMENTATION.md](PRODUCT_DOCUMENTATION.md).
