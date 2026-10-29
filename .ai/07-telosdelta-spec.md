# TelosDelta Architectural Spec
- **Stack Additions**: `@google/genai` (text-embedding-004 & gemini-2.5-pro), `lucide-react`, Mongoose `Roadmap` model.
- **Core Vector Function**: Compute Cosine Similarity between Resume Embedding and Job Description Embedding:
  `similarity = (A · B) / (||A|| * ||B||)` scaled to 0–100%.
- **Skill Stratification Logic**:
  - `baseline`: Standard table-stakes prerequisites (e.g., Git, REST APIs, basic SQL, HTML/CSS).
  - `differentiator`: High-signal, standout capabilities that win senior/production interviews (e.g., Redis distributed caching, RAG vector pipelines, WebSockets, DB sharding).
- **Deliverables**: Every missing differentiator must contain:
  1. `whyCrucial`: Architectural necessity.
  2. `miniProject`: Practical hands-on proof project.
  3. `interviewPitch`: Exact 2-sentence script for viva/interviews.
- **Modularity**: Strict 200-line ceiling per file.