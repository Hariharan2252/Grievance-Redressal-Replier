from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from inference import generate_reply, refine_response

app = FastAPI()

# Allow all origins (for development; restrict in production)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Replace with specific origin(s) if needed
    allow_methods=["*"],
    allow_headers=["*"]
)

# Define request format
class RequestBody(BaseModel):
    text: str
    tone: str
    department: str

# POST endpoint
@app.post("/generate-reply")
def get_reply(request: RequestBody):
    try:
        # Generate raw reply
        raw_reply = generate_reply(request.text)

        # Refine with tone and department
        final_reply = refine_response(raw_reply, request.tone, request.department)

        return {
            "reply": final_reply
        }
    except Exception as e:
        print("Error:", e)
        raise HTTPException(status_code=500, detail="Failed to generate reply")