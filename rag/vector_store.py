import numpy as np

class VectorStore:
    def __init__(self, embedding_engine):
        self.embedding_engine = embedding_engine
        self.documents = []
        self.embeddings = None
        self.index = None
        self.use_faiss = False

        # Attempt to initialize FAISS
        try:
            import faiss
            self.faiss = faiss
            self.use_faiss = True
        except ImportError:
            self.faiss = None
            self.use_faiss = False

    def build_index(self, documents):
        self.documents = documents
        texts = [f"{doc['title']}\n{doc['content']}" for doc in documents]
        
        self.embedding_engine.fit_corpus(texts)
        self.embeddings = self.embedding_engine.embed_documents(texts).astype(np.float32)
        
        dim = self.embeddings.shape[1]
        if self.use_faiss and self.faiss is not None:
            try:
                self.index = self.faiss.IndexFlatIP(dim) # Inner product on normalized vectors = cosine similarity
                self.index.add(self.embeddings)
                print(f"FAISS index created with {len(documents)} documents, dimension {dim}.")
                return
            except Exception as e:
                print(f"FAISS index creation error ({e}), defaulting to high-performance NumPy cosine similarity.")
                self.use_faiss = False

        print(f"Vector store initialized with {len(documents)} documents (NumPy cosine backend).")

    def similarity_search(self, query, top_k=4):
        if not self.documents or self.embeddings is None:
            return []

        q_vec = self.embedding_engine.embed_query(query).astype(np.float32).reshape(1, -1)
        
        if self.use_faiss and self.index is not None:
            try:
                distances, indices = self.index.search(q_vec, top_k)
                results = []
                for score, idx in zip(distances[0], indices[0]):
                    if idx >= 0 and idx < len(self.documents):
                        results.append({
                            "document": self.documents[idx],
                            "score": float(score)
                        })
                return results
            except Exception as e:
                print(f"FAISS search failed ({e}), falling back to NumPy.")

        # NumPy cosine similarity fallback
        scores = np.dot(self.embeddings, q_vec.T).flatten()
        top_indices = np.argsort(scores)[::-1][:top_k]
        
        results = []
        for idx in top_indices:
            results.append({
                "document": self.documents[idx],
                "score": float(scores[idx])
            })
        return results
