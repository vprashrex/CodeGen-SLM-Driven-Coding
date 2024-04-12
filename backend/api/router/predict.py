import asyncio
from fastapi import APIRouter
from fastapi.requests import Request
from fastapi.responses import JSONResponse
import asyncio
from api.pipeline import predict_api
from contextlib import asynccontextmanager
from typing import AsyncGenerator

router = APIRouter()
model = predict_api.CodeGen()


@asynccontextmanager
async def load_model() -> AsyncGenerator[predict_api.CodeGen,None]:
    try:
        yield model
    
    finally:
        pass

@router.post("/api/prediction")
async def predict(request:Request):
    try:
        body = await request.json()
        user_prompt = body["prompt"]
        print(user_prompt)
        async with load_model() as model:
            loop = asyncio.get_event_loop()
            future = loop.run_in_executor(None, model.infer, user_prompt)
            gen_word = await asyncio.wait_for(future, 120)
            print(gen_word)
            return JSONResponse(
                content={
                    "results":gen_word
                },
                status_code=200
            )
    except Exception as e:
        print(e)
        return JSONResponse(
            status_code=200,
            content={"error": str(e)}
        )
