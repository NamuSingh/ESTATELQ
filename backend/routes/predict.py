from fastapi import APIRouter, HTTPException, Depends
from ..models.schemas import PredictRequest, PredictResponse

router = APIRouter(tags=["ML Price Prediction"])

def get_ml_service():
    from ..main import ml_service
    return ml_service

@router.post("/predict", response_model=PredictResponse)
def predict_property_price(req: PredictRequest, ml_service = Depends(get_ml_service)):
    """
    Predict property price using the trained Gradient Boosting Regressor.
    """
    try:
        result = ml_service.predict_price(
    location=req.location,
    area_type=req.area_type,
    availability=req.availability,
    total_sqft=req.total_sqft,
    bhk=req.bhk,
    bath=req.bath,
    balcony=req.balcony
)
        return PredictResponse(**result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")


@router.post("/predict-rf-log", response_model=PredictResponse)
def predict_property_price_rf_log(
    req: PredictRequest,
    ml_service=Depends(get_ml_service)
):
    """
    Predict property price using the experimental Log-Target Random Forest.
    """
    try:
        result = ml_service.predict_price_rf_log(
            location=req.location,
            area_type=req.area_type,
            total_sqft=req.total_sqft,
            bhk=req.bhk,
            bath=req.bath,
            balcony=req.balcony
        )
        return PredictResponse(**result)
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Random Forest prediction error: {str(e)}"
        )

@router.post("/predict-gb-log", response_model=PredictResponse)
def predict_property_price_gb_log(
    req: PredictRequest,
    ml_service=Depends(get_ml_service)
):
    """
    Predict property price using the Log-Target Gradient Boosting model.
    """
    try:
        result = ml_service.predict_price_gb_log(
            location=req.location,
            area_type=req.area_type,
            total_sqft=req.total_sqft,
            bhk=req.bhk,
            bath=req.bath,
            balcony=req.balcony
        )

        return PredictResponse(**result)

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Gradient Boosting prediction error: {str(e)}"
        )