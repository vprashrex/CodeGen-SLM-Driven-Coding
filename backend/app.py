from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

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

    
    from api.router import chat,autocomplete,predict
    app.include_router(chat.router)
    app.include_router(autocomplete.router)
    app.include_router(predict.router)


    return app

app = init_app()