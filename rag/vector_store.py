import numpy as np
import re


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
        """
        Build the vector index from the supplied documents.

        Each document is represented using:
        - title
        - content

        The original document object is preserved so its metadata
        remains available during retrieval.
        """

        self.documents = documents

        # Use the normal title + content representation.
        texts = [
            f"{doc['title']}\n{doc['content']}"
            for doc in documents
        ]

        # Fit the embedding engine on the corpus.
        self.embedding_engine.fit_corpus(texts)

        # Generate normalized document embeddings.
        self.embeddings = (
            self.embedding_engine
            .embed_documents(texts)
            .astype(np.float32)
        )

        dim = self.embeddings.shape[1]

        # ---------------------------------------------------------
        # FAISS index
        # ---------------------------------------------------------
        if self.use_faiss and self.faiss is not None:
            try:
                # Inner product on normalized vectors behaves
                # like cosine similarity.
                self.index = self.faiss.IndexFlatIP(dim)

                self.index.add(self.embeddings)

                print(
                    f"FAISS index created with "
                    f"{len(documents)} documents, "
                    f"dimension {dim}."
                )

                return

            except Exception as e:
                print(
                    f"FAISS index creation error ({e}), "
                    "defaulting to NumPy cosine similarity."
                )

                self.use_faiss = False
                self.index = None

        print(
            f"Vector store initialized with "
            f"{len(documents)} documents "
            "(NumPy cosine backend)."
        )

    def similarity_search(self, query, top_k=4):
        """
        Retrieve the most relevant documents.

        Retrieval happens in two stages:

        1. Semantic/lexical similarity using TF-IDF + FAISS/NumPy.
        2. Metadata-aware reranking using exact location matches.

        The second stage helps queries such as:
            "Tell me about Baner for real estate investment"

        prioritize documents whose metadata contains:
            location = "Baner"
        """

        if not self.documents or self.embeddings is None:
            return []

        # ---------------------------------------------------------
        # Query embedding
        # ---------------------------------------------------------
        q_vec = (
            self.embedding_engine
            .embed_query(query)
            .astype(np.float32)
            .reshape(1, -1)
        )

        # ---------------------------------------------------------
        # 1. Retrieve a larger candidate pool
        # ---------------------------------------------------------
        candidate_k = min(
            len(self.documents),
            max(top_k * 10, 20)
        )

        candidates = []

        # ---------------------------------------------------------
        # FAISS candidate retrieval
        # ---------------------------------------------------------
        if self.use_faiss and self.index is not None:
            try:
                distances, indices = self.index.search(
                    q_vec,
                    candidate_k
                )

                for score, idx in zip(
                    distances[0],
                    indices[0]
                ):
                    if 0 <= idx < len(self.documents):
                        candidates.append(
                            {
                                "document": self.documents[idx],
                                "base_score": float(score)
                            }
                        )

            except Exception as e:
                print(
                    f"FAISS search failed ({e}), "
                    "falling back to NumPy."
                )

                self.use_faiss = False
                self.index = None

        # ---------------------------------------------------------
        # NumPy fallback
        # ---------------------------------------------------------
        if not candidates:
            scores = (
                np.dot(
                    self.embeddings,
                    q_vec.T
                )
                .flatten()
            )

            top_indices = np.argsort(scores)[
                ::-1
            ][:candidate_k]

            candidates = [
                {
                    "document": self.documents[idx],
                    "base_score": float(scores[idx])
                }
                for idx in top_indices
            ]

        # ---------------------------------------------------------
        # 2. Metadata-aware reranking
        # ---------------------------------------------------------
        query_lower = re.sub(r"\s+", " ", query.casefold()).strip()

        reranked_results = []

        for item in candidates:
            doc = item["document"]
            base_score = item["base_score"]

            metadata = doc.get(
                "metadata",
                {}
            )

            location = str(
                metadata.get(
                    "location",
                    ""
                )
            ).strip().lower()

            title = str(
                doc.get(
                    "title",
                    ""
                )
            ).strip().lower()
            bhk = metadata.get("bhk")

            if bhk is None:
                bhk_match = re.search(
                    r"\b([1-9])\s*bhk\b",
                    title
                )
                if bhk_match:
                    bhk = int(bhk_match.group(1))
            doc_type = metadata.get(
                "type",
                ""
            )

            bonus = 0.0

            # -----------------------------------------------------
            # Exact location match
            # -----------------------------------------------------
            if location and location in query_lower:
                bonus += 0.35

                # Dedicated location profile gets an additional
                # small boost over a property listing from the
                # same location.
                if (
                    doc_type == "location"
                    and "location intelligence" in title
                ):
                    bonus += 0.15

            # -----------------------------------------------------
            # Exact title phrase match
            # -----------------------------------------------------
            if title and title in query_lower:
                bonus += 0.20

            # Boost listings matching the requested BHK.
            bhk_match = re.search(
                r"\b([1-9])\s*bhk\b",
                query_lower
            )

            if bhk_match:
                requested_bhk = int(bhk_match.group(1))

                if bhk is not None:
                    try:
                        if int(bhk) == requested_bhk:
                            bonus += 0.40
                        else:
                            bonus -= 0.30
                    except (TypeError, ValueError):
                        pass

            final_score = base_score + bonus

            reranked_results.append(
                {
                    "document": doc,
                    "score": float(final_score),
                    "base_score": float(base_score),
                    "rerank_bonus": float(bonus)
                }
            )

        # ---------------------------------------------------------
        # 3. Sort by final relevance
        # ---------------------------------------------------------
        reranked_results.sort(
            key=lambda x: x["score"],
            reverse=True
        )

        # ---------------------------------------------------------
        # 4. Return only requested number of results
        # ---------------------------------------------------------
        return reranked_results[:top_k]