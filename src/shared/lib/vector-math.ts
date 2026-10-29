/**
 * Vector mathematical operations and scoring calculations for ATS semantic matching.
 */

/**
 * Computes the Euclidean dot product of two vectors of equal dimension.
 *
 * @param a - First vector
 * @param b - Second vector
 * @returns The dot product sum
 * @throws Error if vector dimensions do not match
 */
export function dotProduct(a: number[], b: number[]): number {
  if (a.length !== b.length) {
    throw new Error(
      `Cannot compute dot product: dimension mismatch (${a.length} vs ${b.length})`
    );
  }

  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += a[i] * b[i];
  }
  return sum;
}

/**
 * Computes the Euclidean L2 norm (magnitude) of a vector.
 *
 * @param vec - Input vector
 * @returns The Euclidean magnitude (length)
 */
export function magnitude(vec: number[]): number {
  if (vec.length === 0) {
    return 0;
  }

  let sum = 0;
  for (let i = 0; i < vec.length; i++) {
    sum += vec[i] * vec[i];
  }
  return Math.sqrt(sum);
}

/**
 * Computes the cosine similarity between two vectors, returning a normalized
 * score bounded between 0 and 1.
 *
 * Formula: (A · B) / (||A|| * ||B||)
 *
 * @param a - First vector
 * @param b - Second vector
 * @returns Normalized cosine similarity in range [0, 1]
 */
export function cosineSimilarity(a: number[], b: number[]): number {
  const magA = magnitude(a);
  const magB = magnitude(b);

  if (magA === 0 || magB === 0) {
    return 0;
  }

  const dot = dotProduct(a, b);
  const similarity = dot / (magA * magB);

  if (Number.isNaN(similarity)) {
    return 0;
  }

  // Normalize and clamp between 0 and 1
  return Math.max(0, Math.min(1, similarity));
}

/**
 * Computes the composite ATS Match score using a weighted combination:
 * - 65% Vector Semantic Similarity
 * - 35% Exact Keyword Match Overlap
 *
 * @param vectorSimilarity - Vector cosine similarity (ratio 0-1 or percentage 0-100)
 * @param keywordOverlapRatio - Exact keyword match ratio (ratio 0-1 or percentage 0-100)
 * @returns Integer ATS score between 0 and 100
 */
export function calculateAtsScore(
  vectorSimilarity: number,
  keywordOverlapRatio: number
): number {
  // Normalize if passed as 0-100 percentage values
  const normVector = vectorSimilarity > 1 ? vectorSimilarity / 100 : vectorSimilarity;
  const normKeyword = keywordOverlapRatio > 1 ? keywordOverlapRatio / 100 : keywordOverlapRatio;

  const clampedVector = Math.max(0, Math.min(1, Number.isFinite(normVector) ? normVector : 0));
  const clampedKeyword = Math.max(0, Math.min(1, Number.isFinite(normKeyword) ? normKeyword : 0));

  const weightedScore = clampedVector * 0.65 + clampedKeyword * 0.35;
  return Math.round(weightedScore * 100);
}
