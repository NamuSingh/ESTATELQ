import os
import sys
from dotenv import load_dotenv

load_dotenv()

# Ensure stdout handles unicode if possible
if hasattr(sys.stdout, "reconfigure"):
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

# Add parent directory to path
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from backend.services.ml_service import MLService
from backend.services.recommendation_service import RecommendationService
from backend.services.location_service import LocationService
from backend.services.transit_service import TransitService
from rag.chatbot import RAGChatbot

# Global service instances
ml_service: MLService = None
rec_service: RecommendationService = None
loc_service: LocationService = None
transit_service: TransitService = None
rag_chatbot: RAGChatbot = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    global ml_service, rec_service, loc_service, rag_chatbot, transit_service
    print("[INIT] Initializing ESTATELQ Backend Services...")
    ml_service = MLService(BASE_DIR)
    rec_service = RecommendationService(BASE_DIR)
    loc_service = LocationService(BASE_DIR)
    transit_service = TransitService(BASE_DIR)
    rag_chatbot = RAGChatbot(BASE_DIR)
    print("[READY] All AI & Data Services Loaded.")
    yield
    print("[SHUTDOWN] Shutting down ESTATELQ Backend...")

app = FastAPI(
    title="ESTATELQ – AI-Powered Real Estate Investment Advisor API",
    description="Machine Learning, Generative AI RAG, Recommendation Systems, and Investment Analytics API",
    version="1.0.0",
    lifespan=lifespan
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
from backend.routes.predict import router as predict_router
from backend.routes.recommend import router as recommend_router
from backend.routes.analytics import router as analytics_router
from backend.routes.compare import router as compare_router
from backend.routes.properties import router as properties_router
from backend.routes.locations import router as locations_router
from backend.routes.chat import router as chat_router
from backend.routes.stats import router as stats_router
from backend.routes.transit import router as transit_router
from backend.routes.asking_listings import router as asking_listings_router

app.include_router(predict_router)
app.include_router(recommend_router)
app.include_router(analytics_router)
app.include_router(compare_router)
app.include_router(properties_router)
app.include_router(locations_router)
app.include_router(chat_router)
app.include_router(stats_router)
app.include_router(transit_router)
app.include_router(asking_listings_router)

@app.get("/", tags=["Health Check"])
def root():
    return {
        "platform": "ESTATELQ",
        "tagline": "AI-Powered Real Estate Investment Advisor",
        "status": "online",
        "version": "1.0.0",
        "endpoints": [
            "POST /predict",
            "POST /recommend",
            "POST /investment-analysis",
            "POST /future-price",
            "POST /compare",
            "POST /chat",
            "GET /properties",
            "GET /locations",
            "GET /market-stats"
        ]
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="127.0.0.1", port=8000, reload=True)
