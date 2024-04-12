from fastapi import FastAPI,Request,Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.templating import Jinja2Templates
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse
from contextvars import ContextVar

origins = [
    "*"
]

def init_app():
    '''
    initliaze db here
    '''


    VERSION = "0.1"
    
    app = FastAPI()
    app.add_middleware(
        CORSMiddleware,
        allow_origins=origins,
        allow_methods=["*"],
        allow_headers=["*"]
    )

    # mounting the static files
    app.mount("/static",StaticFiles(directory="./static"),name="static")
    templates = Jinja2Templates(directory="./templates/")

    # render index.html
    @app.get("/codegen",response_class=HTMLResponse)
    async def index(request:Request):
        return templates.TemplateResponse("index.html",context={"request":request})

    @app.get("/autocomplete",response_class=HTMLResponse)
    async def index2(request:Request):
        return templates.TemplateResponse("index.html",context={"request":request})

    from api.router import conv, autoconv, autocomplete, chat
    from api.dependencies import dependency

    app.include_router(chat.router)
    app.include_router(conv.router)
    app.include_router(dependency.router)
    app.include_router(autoconv.router)
    app.include_router(autocomplete.router)

    return app

app = init_app()