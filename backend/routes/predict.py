from fastapi import APIRouter, HTTPException, Depends
from ..models.schemas import PredictRequest, PredictResponse

router = APIRouter(tags=["ML Price Prediction"])

def get_ml_service():
    from ..main import ml_service
    return ml_service

@router.post("/predict", response_model=PredictResponse)
def predict_property_price(req: PredictRequest, ml_service = Depends(get_ml_service)):
    """
    Predict property price using the trained Machine Learning model (Random Forest / Best evaluated model).
    """
    try:
        result = ml_service.predict_price(
            location=req.location,
            total_sqft=req.total_sqft,
            bhk=req.bhk,
            bath=req.bath,
            balcony=req.balcony
        )
        return PredictResponse(**result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")
