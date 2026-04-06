# FastAPI server implementation
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import routes
import uvicorn



app = FastAPI()
app.add_middleware(
	CORSMiddleware,
	allow_origins=["*"],  # You can restrict this to your frontend domain
	allow_credentials=True,
	allow_methods=["*"],
	allow_headers=["*"],
)
app.include_router(routes)


if __name__ == "__main__":
	uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
