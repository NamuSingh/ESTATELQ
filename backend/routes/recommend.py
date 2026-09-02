from fastapi import APIRouter, HTTPException, Depends
from ..models.schemas import RecommendRequest, RecommendResponse

router = APIRouter(tags=["Recommendations"])

def get_rec_service():
    from ..main import rec_service
    return rec_service

@router.post("/recommend", response_model=RecommendResponse)
def get_recommendations(req: RecommendRequest, rec_service = Depends(get_rec_service)):
    """
    Get personalized property recommendations based on budget, BHK, location, and investment purpose using Cosine Similarity.
    """
    try:
        results = rec_service.recommend(
            budget_min=req.budget_min,
            budget_max=req.budget_max,
            preferred_locations=req.preferred_locations,
            bhk=req.bhk,
            property_type=req.property_type,
            investment_purpose=req.investment_purpose,
            min_area=req.min_area,
            top_n=req.top_n
        )
        return RecommendResponse(
            total_recommended=len(results),
            recommendations=results
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Recommendation error: {str(e)}")
