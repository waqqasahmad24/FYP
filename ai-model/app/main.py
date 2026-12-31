from fastapi import FastAPI
from .schemas import PredictRequest, PredictResponse, ModelInfo
from .adapter import parse_instruction

app = FastAPI(
    title="NakshaAI Model Service",
    description=(
        "Dedicated Python FastAPI inference service for NakshaAI architectural "
        "instructions. Currently uses a clearly labeled development adapter until "
        "a custom-trained model is loaded into models/."
    ),
    version="1.0.0",
)


@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "NakshaAI Python FastAPI AI Service",
        "modelInfo": ModelInfo().model_dump(),
    }


@app.post("/predict", response_model=PredictResponse)
def predict(payload: PredictRequest):
    return parse_instruction(payload)
