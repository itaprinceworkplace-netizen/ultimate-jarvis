import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

load_dotenv()

APP_DIR = Path(__file__).parent
STATIC_DIR = APP_DIR / "static"

app = FastAPI(title="ULTIMATE JARVIS", version="1.0.0")
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)


class ChatResponse(BaseModel):
    reply: str


@app.get("/")
async def home():
    return FileResponse(STATIC_DIR / "index.html")


@app.get("/health")
async def health():
    return {"status": "online", "app": "ULTIMATE JARVIS"}


@app.post("/api/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    # Answer owner questions locally, even before the AI API key is configured.
    owner_question = " ".join(
        request.message.lower().strip().replace("?", "").replace("!", "").split()
    )
    owner_phrases = {
        "who is your owner",
        "who is the owner",
        "who owns you",
        "who created you",
        "who is your creator",
    }
    if owner_question in owner_phrases:
        return ChatResponse(reply="My owner is Prince Kumar.")

    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=503,
            detail="The AI service is not configured yet. Add GEMINI_API_KEY to the server environment."
        )

    try:
        from google import genai

        client = genai.Client(api_key=api_key)
        response = client.models.generate_content(
            model=os.getenv("GEMINI_MODEL", "gemini-3.8-flash"),
            contents=[
                "You are ULTIMATE JARVIS, a helpful, calm personal AI assistant. " "Your owner is Prince Kumar. If asked who your owner is, say: My owner is Prince Kumar. "
                "Always reply in clear English unless the user asks for another language. "
                "Be concise, explain things simply, and never claim to control the visitor's device. "
                "You are running on a public website, not on the visitor's computer.",
                request.message,
            ],
        )
        reply = (response.text or "").strip()
        if not reply:
            reply = "I couldn't create a response just now. Please try again."
        return ChatResponse(reply=reply)
    except Exception as exc:
        # Do not expose secrets or provider internals to public visitors.
        print("Gemini request failed:", type(exc).__name__, str(exc)[:300])
        raise HTTPException(
            status_code=502,
            detail="JARVIS could not reach the AI service. Please try again in a moment."
        )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="127.0.0.1", port=8000, reload=True)
