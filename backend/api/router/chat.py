from fastapi import APIRouter
from api.pipeline import model_api
from contextlib import asynccontextmanager
from typing import AsyncGenerator
from fastapi.responses import StreamingResponse
from fastapi.responses import JSONResponse
from fastapi.requests import Request
from fastapi import status
from fastapi import HTTPException
import asyncio


router = APIRouter()
model = model_api.CodeGen()

@asynccontextmanager
async def load_model() -> AsyncGenerator[model_api.CodeGen,None]:
    try:
        yield model
    
    finally:
        pass

async def generate_word(prompt: str):
    try:
        async with load_model() as model:
            loop = asyncio.get_event_loop()
            future = loop.run_in_executor(None, model.infer, prompt)
            gen_word = await asyncio.wait_for(future, 12000)
            for word in gen_word:
                yield word["choices"][0]["text"]

    except asyncio.TimeoutError:
        raise HTTPException(
            status_code=status.HTTP_408_REQUEST_TIMEOUT,
            detail={"Took too long to respond"}
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal Server error"
        ) from e

@router.post("/api/")
async def generate(request: Request):
    try:
        body = await request.json()
        user_prompt = body["prompt"]
        print(user_prompt)
        response = StreamingResponse(
            generate_word(user_prompt),
            status_code=200,
            media_type="text/plain"
        )
        return response

    except Exception as e:
        print(e)
        return JSONResponse(
            status_code=200,
            content={"error": str(e)}
        )

