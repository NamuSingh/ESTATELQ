import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer

class HybridEmbeddingEngine:
    def __init__(self):
        # High precision N-gram TF-IDF vectorizer (unigrams, bigrams, trigrams)
        self.tfidf = TfidfVectorizer(
            ngram_range=(1, 3),
            stop_words="english",
            sublinear_tf=True
        )
        self._fitted = False

    def fit_corpus(self, texts):
        self.tfidf.fit(texts)
        self._fitted = True

    def embed_documents(self, texts):
        if not self._fitted:
            self.fit_corpus(texts)
        matrix = self.tfidf.transform(texts).toarray().astype(np.float32)
        # L2 Normalize
        norms = np.linalg.norm(matrix, axis=1, keepdims=True)
        norms[norms == 0] = 1.0
        return matrix / norms

    def embed_query(self, query):
        if not self._fitted:
            raise ValueError("Corpus must be fitted before embedding queries.")
        q_vec = self.tfidf.transform([query]).toarray().astype(np.float32)
        norm = np.linalg.norm(q_vec)
        if norm > 0:
            q_vec = q_vec / norm
        return q_vec[0]
