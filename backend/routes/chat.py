from fastapi import APIRouter, HTTPException, Depends
from ..models.schemas import ChatRequest, ChatResponse

router = APIRouter(tags=["RAG AI Chatbot"])

def get_rag_chatbot():
    from ..main import rag_chatbot
    return rag_chatbot

@router.post("/chat", response_model=ChatResponse)
def ask_ai_advisor(req: ChatRequest, bot = Depends(get_rag_chatbot)):
    """
    RAG-powered conversational real estate investment advisor.
    """
    try:
        history_list = [{"role": m.role, "content": m.content} for m in req.history] if req.history else []
        result = bot.ask(query=req.message, conversation_history=history_list)
        return ChatResponse(
            answer=result["answer"],
            citations=result["citations"],
            source=result["source"]
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Chat error: {str(e)}")
