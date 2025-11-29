from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Optional, List
import random
import uvicorn

app = FastAPI(title="TraderX AI Agents")

# --- Data Models ---

class ExpertEvaluationRequest(BaseModel):
    trader_id: str
    history: List[dict] # Mock history for now

class ExpertEvaluationResponse(BaseModel):
    score: int
    ranking: str
    risk_level: str

class MarketStatusResponse(BaseModel):
    symbol: Optional[str]
    status: str # 'NORMAL', 'HIGH', 'EXTREME'
    volatility_score: float

class ComplianceCheckRequest(BaseModel):
    symbol: str
    side: str
    quantity: float
    price: Optional[float] = None

class ComplianceCheckResponse(BaseModel):
    decision: str # 'APPROVED', 'BLOCKED'
    reason: Optional[str] = None

# --- Agents ---

@app.post("/agents/evaluate-expert", response_model=ExpertEvaluationResponse)
async def evaluate_expert(request: ExpertEvaluationRequest):
    """
    Expert Evaluation Agent:
    Analyzes trader history to assign a score and risk profile.
    (Mock Logic: Random score for MVP)
    """
    # Mock logic
    score = random.randint(50, 99)
    
    if score >= 90:
        ranking = "Elite"
        risk_level = "Low"
    elif score >= 75:
        ranking = "Pro"
        risk_level = "Medium"
    else:
        ranking = "Rookie"
        risk_level = "High"
        
    return {
        "score": score,
        "ranking": ranking,
        "risk_level": risk_level
    }

@app.get("/agents/market-status", response_model=MarketStatusResponse)
async def market_status(symbol: Optional[str] = None):
    """
    Market Monitoring Agent:
    Checks market volatility.
    (Mock Logic: Randomly returns HIGH/EXTREME volatility)
    """
    # Mock logic: 80% Normal, 15% High, 5% Extreme
    rand = random.random()
    if rand < 0.8:
        status = "NORMAL"
        score = random.uniform(10, 30)
    elif rand < 0.95:
        status = "HIGH"
        score = random.uniform(30, 60)
    else:
        status = "EXTREME"
        score = random.uniform(60, 100)
        
    return {
        "symbol": symbol or "GLOBAL",
        "status": status,
        "volatility_score": round(score, 2)
    }

@app.post("/agents/compliance-check", response_model=ComplianceCheckResponse)
async def compliance_check(request: ComplianceCheckRequest):
    """
    Compliance Agent:
    Validates trades against rules and market conditions.
    """
    # Rule 1: Block restricted symbols
    restricted_symbols = ["DOGE", "SHIB", "PEPE"]
    if request.symbol.upper() in restricted_symbols:
        return {
            "decision": "BLOCKED",
            "reason": f"Symbol {request.symbol} is restricted by risk policy."
        }
        
    # Rule 2: Check Market Volatility (Internal call to Market Agent logic)
    # For MVP, let's just simulate it here or call the function if we refactor.
    # Let's simulate a random volatility check failure for demo purposes
    # if the symbol is 'VOLATILE'
    if request.symbol.upper() == "VOLATILE":
         return {
            "decision": "BLOCKED",
            "reason": "Market volatility is EXTREME. Trading suspended."
        }

    return {
        "decision": "APPROVED",
        "reason": "Trade complies with all rules."
    }

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
