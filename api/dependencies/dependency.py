from contextvars import ContextVar
from fastapi import APIRouter,Request
from fastapi.responses import HTMLResponse
import redis

router = APIRouter()

class ContextWrapper:
    def __init__(self, default=None):
        self.__value = ContextVar("user_data", default=default)

    def set(self, value):
        self.__value.set(value)

    def get(self, default=None):
        return self.__value.get(default)

    def update(self, value):
        self.__value.set(value)

    def delete(self):
        self.__value.set(None)

user_data_context = {}


@router.get("/redis-cloud", response_class=HTMLResponse)
async def redis_cloud(request: Request):
    user_data = request.headers.get("userData")
    print(user_data)
    user_data_context["user_data"] = user_data
