import json
import math
import os
import re
import time
from pathlib import Path
from typing import Any, Dict, List, Optional

from .knowledge_base import load_all_documents
from .embeddings import HybridEmbeddingEngine
from .vector_store import VectorStore


class RAGChatbot:
    """ESTATELQ retrieval-augmented chatbot with property ranking."""

    def __init__(self, project_root=None):
        self.project_root = (
        Path(project_root).resolve()
        if project_root is not None
        else Path(__file__).resolve().parent.parent
    )
        self.properties_path = self.project_root / "data" / "properties.json"

        self.embedding_engine = HybridEmbeddingEngine()
        self.vector_store = VectorStore(self.embedding_engine)
        self.documents = []

        self._load_and_index()

    # --------------------------------------------------
    # KNOWLEDGE BASE
    # --------------------------------------------------

    def _load_and_index(self) -> None:
        """Load knowledge-base documents and create the search index."""
        try:
            # The shared knowledge_base.py implementation accepts
            # the project root as its argument.
            docs = load_all_documents(str(self.project_root))

            if not docs:
                print("Warning: ESTATELQ knowledge base is empty.")
                return

            self.documents = docs
            self.vector_store.build_index(docs)

            print(f"ESTATELQ RAG index ready: {len(docs)} documents.")

        except Exception as exc:
            print(f"Warning: Could not build the RAG index: {exc}")

    # --------------------------------------------------
    # DATA HELPERS
    # --------------------------------------------------

    @staticmethod
    def _to_number(value: Any) -> Optional[float]:
        if value is None or isinstance(value, bool):
            return None

        try:
            number = float(str(value).replace(",", "").strip())
            return number if math.isfinite(number) else None
        except (TypeError, ValueError):
            return None

    def _load_properties(self) -> List[Dict[str, Any]]:
        try:
            with self.properties_path.open("r", encoding="utf-8") as file:
                data = json.load(file)

        except (OSError, json.JSONDecodeError) as exc:
            print(f"Could not read property dataset: {exc}")
            return []

        if isinstance(data, list):
            properties = data
        elif isinstance(data, dict):
            properties = data.get("properties", [])
        else:
            return []

        return [
            item for item in properties
            if isinstance(item, dict)
        ] if isinstance(properties, list) else []

    @staticmethod
    def _get_location(record: Dict[str, Any]) -> str:
        for key in ("location", "site_location", "locality", "area"):
            value = record.get(key)
            if isinstance(value, str) and value.strip():
                return value.strip()
        return "Location not specified"

    @staticmethod
    def _get_name(record: Dict[str, Any]) -> str:
        for key in ("name", "title", "property_name"):
            value = record.get(key)
            if isinstance(value, str) and value.strip():
                return value.strip()
        return "Unnamed property"

    @staticmethod
    def _get_valid_yield(record: Dict[str, Any]) -> Optional[float]:
        value = RAGChatbot._to_number(record.get("rental_yield"))
        if value is None or value < 0:
            return None
        return value

    @staticmethod
    def _format_money_lakh(value: Any) -> str:
        number = RAGChatbot._to_number(value)
        if number is None:
            return "Not available"
        return f"₹{number:,.2f} lakh"

    @staticmethod
    def _format_monthly_rent(value: Any) -> str:
        number = RAGChatbot._to_number(value)
        if number is None:
            return "Not available"
        return f"₹{number:,.0f}/month"

    # --------------------------------------------------
    # RENTAL-YIELD QUERY DETECTION
    # --------------------------------------------------

    @staticmethod
    def _is_rental_yield_query(query: str) -> bool:
        q = query.casefold()

        yield_terms = (
            "rental yield",
            "rental return",
            "rental returns",
            "yield",
        )
        ranking_terms = (
    "highest", "lowest", "best", "maximum", "minimum",
    "max", "min", "top", "rank",
)

        return (
            any(term in q for term in yield_terms)
            and any(term in q for term in ranking_terms)
        )

    @staticmethod
    def _is_lowest_query(query: str) -> bool:
        return any(
            re.search(pattern, query.casefold())
            for pattern in (
                r"\blowest\b",
                r"\bminimum\b",
                r"\bmin\b",
                r"\bleast\b",
                r"\bsmallest\b",
            )
        )

    @staticmethod
    def _find_location(
        query: str,
        properties: List[Dict[str, Any]],
    ) -> Optional[str]:
        query_lower = query.casefold()

        locations = {
            RAGChatbot._get_location(record)
            for record in properties
        }
        locations.discard("Location not specified")

        for location in sorted(locations, key=len, reverse=True):
            pattern = (
                r"(?<!\w)"
                + re.escape(location.casefold())
                + r"(?!\w)"
            )
            if re.search(pattern, query_lower):
                return location

        return None

    # --------------------------------------------------
    # STRUCTURED RENTAL-YIELD RANKING
    # --------------------------------------------------

    def _rank_rental_yields(
        self,
        query: str,
    ) -> Optional[Dict[str, Any]]:
        if not self._is_rental_yield_query(query):
            return None

        properties = self._load_properties()

        if not properties:
            return {
                "answer": (
                    "I couldn't load the ESTATELQ property dataset, "
                    "so I can't reliably rank rental yields."
                ),
                "citations": [],
                "source": "project_dataset",
            }

        requested_location = self._find_location(query, properties)
        candidates = []

        for record in properties:
            location = self._get_location(record)

            if (
                requested_location
                and location.casefold() != requested_location.casefold()
            ):
                continue

            rental_yield = self._get_valid_yield(record)
            if rental_yield is None:
                continue

            candidates.append({
                "property": record,
                "location": location,
                "rental_yield": rental_yield,
            })


        if not candidates:
            scope = (
                f" in {requested_location}"
                if requested_location
                else " in the current dataset"
            )
            return {
                "answer": f"No valid rental-yield records were found{scope}.",
                "citations": [{
                    "source": str(self.properties_path),
                    "type": "project_dataset",
                }],
                "source": "project_dataset",
            }

        is_lowest = self._is_lowest_query(query)
        candidates.sort(
            key=lambda item: item["rental_yield"],
            reverse=not is_lowest,
        )

        best = candidates[0]
        record = best["property"]
        rank_word = "lowest" if is_lowest else "highest"

        scope = (
            f" in {requested_location}"
            if requested_location
            else " across the available dataset"
        )

        answer = [
            f"Based on the current ESTATELQ dataset, the **{rank_word} "
            f"recorded rental yield**{scope} is:\n\n",
            f"**{self._get_name(record)}**\n\n",
            f"- **Location:** {best['location']}\n",
            f"- **Rental yield:** {best['rental_yield']:.2f}%\n",
        ]

        price = record.get("price_lakh", record.get("price"))
        rent = record.get(
            "expected_monthly_rent",
            record.get("monthly_rent"),
        )

        if price is not None:
            answer.append(
                f"- **Listed price:** {self._format_money_lakh(price)}\n"
            )

        if rent is not None:
            answer.append(
                f"- **Expected monthly rent:** "
                f"{self._format_monthly_rent(rent)}\n"
            )

        answer.append("\n### Rental-yield comparison\n\n")

        for index, item in enumerate(candidates[:5], start=1):
            answer.append(
                f"{index}. **{self._get_name(item['property'])}** — "
                f"{item['location']}, "
                f"**{item['rental_yield']:.2f}%**\n"
            )

        answer.append(
            "\n> This ranking uses recorded ESTATELQ project data. "
            "It is not a live-market ranking or a guarantee of rental "
            "income. Verify property details before making decisions.\n"
        )

        return {
            "answer": "".join(answer),
            "citations": [{
    "id": "property-dataset",
    "title": "ESTATELQ Property Dataset",
    "category": "project_dataset",
    "relevance_score": 1.0,
    "source_type": "project_dataset",
    "source_name": str(self.properties_path),
    "evidence_status": "project_data",
}],
            "source": "project_dataset",
        }

    # --------------------------------------------------
    # PROPERTY COMPARISON
    # --------------------------------------------------

    def _compare_named_properties(self, query: str) -> Optional[Dict[str, Any]]:
        """Compare explicitly named properties using the ESTATELQ dataset."""
        query_lower = query.casefold()

        comparison_terms = (
            "compare",
            "comparison",
            "versus",
            " vs ",
            "difference between",
            "which is better",
        )

        if not any(term in query_lower for term in comparison_terms):
            return None

        properties = self._load_properties()
        if not properties:
            return None

        # Find properties whose full names appear in the user's question.
        matches = []
        for record in properties:
            name = self._get_name(record)
            if name.casefold() in query_lower:
                matches.append(record)

        # Remove duplicate records.
        unique_matches = []
        seen_ids = set()

        for record in matches:
            record_id = record.get("id") or self._get_name(record)
            if record_id not in seen_ids:
                seen_ids.add(record_id)
                unique_matches.append(record)

        if len(unique_matches) < 2:
            return None

        def get_number(record, *keys):
            for key in keys:
                value = self._to_number(record.get(key))
                if value is not None:
                    return value
            return None

        def display(value, formatter):
            return "Not available" if value is None else formatter(value)

        lines = [
            "## Property comparison",
            "",
            "Figures below are from the ESTATELQ project dataset.",
            "",
        ]

        for record in unique_matches[:4]:
            name = self._get_name(record)
            location = self._get_location(record)
            price = get_number(record, "price_lakh", "price")
            rent = get_number(
                record, "expected_monthly_rent", "monthly_rent"
            )
            price_value = get_number(record, "price_lakh", "price")
            rent_value = get_number(
                record, "expected_monthly_rent", "monthly_rent"
            )

            rental_yield = (
        (rent_value * 12 / (price_value * 100000)) * 100
        if price_value is not None
        and price_value > 0
        and rent_value is not None
        and rent_value >= 0
        else None
)
            investment_score = get_number(record, "investment_score")
            risk = record.get("risk_level")

            lines.extend([
                f"### {name}",
                f"- **Location:** {location}",
                f"- **Price:** {display(price, lambda x: f'₹{x:,.2f} lakh')}",
                f"- **Expected monthly rent:** {display(rent, lambda x: f'₹{x:,.0f}')}",
                f"- **Rental yield:** {display(rental_yield, lambda x: f'{x:.2f}%')}",
                f"- **Investment score:** {display(investment_score, lambda x: f'{x:.1f}/10')}",
                f"- **Risk level:** {risk if isinstance(risk, str) and risk.strip() else 'Not available'}",
                "",
            ])

        # Recommend the property with the highest recorded rental yield.
        valid_yields = [
    record for record in unique_matches[:4]
    if (
        get_number(record, "expected_monthly_rent", "monthly_rent") is not None
        and get_number(record, "expected_monthly_rent", "monthly_rent") >= 0
        and get_number(record, "price_lakh", "price") is not None
        and get_number(record, "price_lakh", "price") > 0
    )
]

        if valid_yields:
            best = max(
                valid_yields,
                key=lambda record: (
                    get_number(record, "expected_monthly_rent", "monthly_rent") * 12
                    / (get_number(record, "price_lakh", "price") * 100000)
                ) * 100,
           )

            best_price = get_number(best, "price_lakh", "price")
            best_rent = get_number(best, "expected_monthly_rent", "monthly_rent")
            best_yield = (best_rent * 12 / (best_price * 100000)) * 100

            lines.extend([
                "### Rental-income comparison",
                f"**Highest recorded rental yield:** "
                f"{self._get_name(best)} ({best_yield:.2f}%).",
                "",
                "A higher recorded rental yield does not guarantee future income.",
            ])

        return {
            "answer": "\n".join(lines),
            "citations": [{
                "id": "property-dataset",
                "title": "ESTATELQ Property Dataset",
                "category": "project_dataset",
                "relevance_score": 1.0,
                "source_type": "project_dataset",
                "source_name": str(self.properties_path),
                "evidence_status": "project_data",
            }],
            "source": "project_dataset",
        }

    # --------------------------------------------------
    # MAIN CHAT METHOD
    # --------------------------------------------------

    def ask(self,query: str,conversation_history=None) -> Dict[str, Any]:
        if not isinstance(query, str) or not query.strip():
            return {
                "answer": "Please enter a question about ESTATELQ.",
                "citations": [],
                "source": "validation",
            }

        query = query.strip()

        # Handle comparisons of explicitly named properties first.
        comparison_result = self._compare_named_properties(query)
        if comparison_result is not None:
            return comparison_result

        # Use the full dataset for rental-yield rankings.
        structured_result = self._rank_rental_yields(query)
        if structured_result is not None:
            return structured_result

        # Retrieve relevant knowledge-base documents.

        retrieval_start = time.perf_counter()

        try:
            retrieved_docs = self.vector_store.similarity_search(
                query,
                top_k=4,
            )
            print(
                f"RAG retrieval time: "
                f"{time.perf_counter() - retrieval_start:.2f} seconds"
            )
        except Exception as exc:
            print(f"RAG retrieval failed: {exc}")
            retrieved_docs = []


        if not retrieved_docs:
            return {
                "answer": (
                    "I couldn't find enough relevant information in the "
                    "current ESTATELQ knowledge base to answer reliably. "
                    "Try asking about a property, location, price, rental "
                    "yield, or investment consideration."
                ),
                "citations": [],
                "source": "knowledge_base",
            }

        context_parts = []
        citations = []

        for index, result in enumerate(retrieved_docs, start=1):
            if (
                isinstance(result, dict)
                and isinstance(result.get("document"), dict)
            ):
                doc = result["document"]
            else:
                doc = result

            if isinstance(doc, dict):
                content = (
                    doc.get("content")
                    or doc.get("page_content")
                    or ""
                )
                metadata = doc.get("metadata") or {}
                title = doc.get("title") or f"Retrieved document {index}"
            else:
                content = getattr(doc, "page_content", "") or ""
                metadata = getattr(doc, "metadata", {}) or {}
                title = f"Retrieved document {index}"

            content = str(content).strip()

            if not isinstance(metadata, dict):
                metadata = {}

            if content:
                context_parts.append(
                    f"[Document {index}: {title}]\n{content}"
                )

            source = (
                metadata.get("source")
                or metadata.get("source_name")
                or metadata.get("file_path")
                or metadata.get("name")
                or title
            )

            score = (
                result.get("score", 1.0)
                if isinstance(result, dict)
                else 1.0
            )

            try:
                score = float(score)
            except (TypeError, ValueError):
                score = 1.0

            citations.append({
                "id": f"rag-document-{index}",
                "title": str(metadata.get("title") or title),
                "category": str(
                    metadata.get("category") or "knowledge_base"
                ),
                "relevance_score": score,
                "source_type": "knowledge_base",
                "source_name": str(source),
                "evidence_status": "retrieved_document",
            })

        context = "\n\n".join(context_parts)

        print("RAG DEBUG - Context length:", len(context))
        print("RAG DEBUG - Context preview:", context[:500])

        if not context.strip():
            return {
                "answer": (
                    "Relevant documents were retrieved, but their text "
                    "could not be extracted. Please check the document "
                    "format in the vector store."
                ),
                "citations": citations,
                "source": "knowledge_base",
            }

        # Prefer a configured external LLM when available.
        llm_start = time.perf_counter()

        external_answer = self._try_external_llm(query, context)

        print(
            f"External LLM response time: "
            f"{time.perf_counter() - llm_start:.2f} seconds"
        )

        if external_answer:
            return {
                "answer": external_answer,
                "citations": citations,
                "source": "rag",
            }

        # Local evidence-based fallback.
        return {
            "answer": self._synthesize_rag_response(context),
            "citations": citations,
            "source": "rag",
        }

    # --------------------------------------------------
    # OPTIONAL EXTERNAL LLM
    # --------------------------------------------------

    # --------------------------------------------------
    # OPTIONAL EXTERNAL LLM
    # --------------------------------------------------

    def _try_external_llm(
        self,
        query: str,
        context: str,
    ) -> Optional[str]:
        if not context.strip():
            return None

        prompt = f"""
You are ESTATELQ, a real-estate information assistant.

Answer the user's question using only the supplied ESTATELQ context.
Do not invent property names, prices, rental yields, amenities,
locations, distances, or market statistics.
Distinguish project data from verified live-market facts.
If the context is insufficient, say so clearly.
Do not claim to have checked live listings.

USER QUESTION:
{query}

RETRIEVED CONTEXT:
{context}

Give a clear, practical answer in Markdown.
""".strip()

        # Try Gemini first.
        gemini_key = (
            os.getenv("GEMINI_API_KEY")
            or os.getenv("GOOGLE_API_KEY")
        )

        if gemini_key:
            try:
                from google import genai

                client = genai.Client(api_key=gemini_key)


                gemini_start = time.perf_counter()

                response = client.models.generate_content(
                    model="gemini-3.8-flash",
                    contents=prompt,
                )

                print(
                    f"Gemini API time: "
                    f"{time.perf_counter() - gemini_start:.2f} seconds"
                )


                answer = getattr(response, "text", None)

                if isinstance(answer, str) and answer.strip():
                    return answer.strip()

                print("Gemini returned an empty response.")

            except Exception as exc:
                print(f"Gemini request failed: {exc}")

        # Try OpenAI if configured.
        openai_key = os.getenv("OPENAI_API_KEY")

        if openai_key:
            try:
                from openai import OpenAI

                client = OpenAI(
                    api_key=openai_key,
                    timeout=15.0,
                    max_retries=0,
                )

                response = client.chat.completions.create(
                    model="gpt-4o-mini",
                    messages=[
                        {
                            "role": "system",
                            "content": (
                                "You are ESTATELQ. Ground factual claims "
                                "in the supplied context. Never invent facts."
                            ),
                        },
                        {"role": "user", "content": prompt},
                    ],
                    temperature=0.2,
                )

                answer = response.choices[0].message.content

                if isinstance(answer, str) and answer.strip():
                    return answer.strip()

            except Exception as exc:
                print(f"OpenAI request failed: {exc}")

        return None

    # --------------------------------------------------
    # LOCAL RAG FALLBACK
    # --------------------------------------------------

    @staticmethod
    def _synthesize_rag_response(context: str) -> str:
        if not context.strip():
            return (
                "I couldn't find enough information in the ESTATELQ "
                "knowledge base to answer reliably."
            )

        return (
            "Here is the information retrieved from the ESTATELQ "
            "knowledge base. This answer is limited to the available "
            "records; verify important details before making a decision."
            "\n\n"
            + context[:6000]
        )
