# TelosCraft Architectural Spec
- **Stack Additions**: `pdf-parse` (text extraction), `@react-pdf/renderer` (deterministic ATS PDF export), `@google/genai` (structured parsing and bullet rewriting).
- **Core Principle**: Deterministic structure first, Generative power second. 
- **ATS Rules**: Single-column layout, standard headings (`Professional Experience`, `Skills`, `Education`), zero graphical icons/progress bars in the final PDF, plain bullet markers.
- **Rewriter Heuristic**: Every rewritten bullet MUST follow the Google XYZ formula: "Accomplished [X] as measured by [Y], by doing [Z]".
- **Output Constraints**: All Gemini parsing and rewriter endpoints MUST enforce `response_mime_type: "application/json"` verified with Zod.
