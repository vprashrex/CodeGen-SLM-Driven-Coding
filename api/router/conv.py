'''

jwt :

conv_id
time_stamp: for each conversation

user_id
last_session: timestamp


get database handling here

MESSAGE HANDLER

TO DO THE FOLLOWING APPROACH CREATE

async def get_conv_id()


TO DO:
1. GET MY CONVERSATION ---> USE CONVERSATION ID TO FETCH THE ONE PARTICULAR CONVERSATION

# jwt ---> [user_id,conv_id -- current_conv] --> store cookie
2. GET CONVERSATION HISTORY ---> USE JWT TO GET ALL THE CONVERSATION OF THE PARTICULAR USER : IF USER LOGGED IN


3. GET CONVERSATION FROM COOKIES ---> IF USER IS NOT LOGGED IN
    STORING ALL THE CONVERSATION OF THE USERS IN COOKIES SO THAT
    ONCE HE CLOSED THE BROWSER COOKIES WILL BE DESTROYED

4. DELETE CONVERSATION ---> USE CONVERSATION ID TO DELETE THE PARTIUCLAR CONVERSATION

5. DELETE ALL CONVERSATION ---> USE EMAIL_ID/USER_ID TO DELETE ALL CONVERSATION
    #guest-mode ---> cookie(user_id --> random user_id genearate for every session)
    userid --> random uuid --> python --> cookie_store --> get id using cookie ---> timeout [1hr] ---> delete chats

    store 
    user_id  ----> global variables ---> easily we can fetch this in js and send id ---> python routes ke undar
    conv_id 

6. UPDATE CONVERSATION_TITLE --> GET CONV_ID ---> AND UPDATE THE TITLE OF CONV IN DB

7. GENERATE_CONV_TITLE ---> USE CONV_ID --> TO GENERATE_THE TITLE 
   CONV_TITLE --> WILL BE BASED ON THE FIRST QUESTION

'''

'''

schema 

class Conversation:
    conv_id: str(uuid.uuid4())  
    conv_title: first_question
    q/a: [{q:a},{q:a},{q:a}] 
    datetime: timestamp
'''

'''
const conv_id = cookie.get(conv_id)

post("/conv/conv_id")

@route.get("/conv/{conv_id}")
async def get_conv_id(conv_id: str):
    print(conv_id)
'''

############## CODE START ########################

from fastapi import APIRouter
from pydantic import BaseModel
from fastapi.responses import JSONResponse
import json
import redis
from fastapi.responses import JSONResponse
from api.dependencies.dependency import user_data_context
from fastapi.requests import Request
import json


router = APIRouter()
shared_state = redis.Redis(host="localhost",port=6379,db=3,decode_responses=True)

@router.post("/codegen/redisRefresh")
async def redis_set(request:Request,):
    try:
        if user_data_context == {}:
            print("no cloud is wordking!")
            shared_state.set("cloud","none")
        else:
            email = user_data_context["user_data"]
            shared_state.set("cloud", email)
    except Exception as e:
        print(e)

cloud = shared_state.get("cloud")
if cloud == "none":
    r = redis.StrictRedis(host="localhost", port=6379, db=0)    
    sessions = "session"
else:
    sessions = cloud # email
    sessions = str(sessions)
    print("cloud data : {}".format(cloud))
    r = redis.Redis(
    host='redis-11647.c305.ap-south-1-1.ec2.cloud.redislabs.com',
    port=11647,
    password='ASDzwRLohrWAfAEWkz9I8FGMj0yw0S0F'
)

'''isLoggedIn: bool
isLoggedIn = True

if isLoggedIn == True:
    sessions = "mytesting1@email.com"
    r = redis.Redis(
    host='redis-11647.c305.ap-south-1-1.ec2.cloud.redislabs.com',
    port=11647,
    password='ASDzwRLohrWAfAEWkz9I8FGMj0yw0S0F'
)
else:
    r = redis.StrictRedis(host="localhost", port=6379, db=0)    
    sessions = "session"'''
    

class ChatHtml(BaseModel):
    session_id: str

############# DELETE SESSION_ID ##############

'''
THIS WILL REMOVE THE SESSION_ID FROM THE REDIS

JS CODE LINE NO 500 TO 514 (main.js)
'''

@router.post("/codegen/remove_session")
async def remove_session(session:ChatHtml,):
    try:
        r.delete(session.session_id)
        retrieved_data = r.lrange(sessions, 0, -1) 
        for i in retrieved_data:
            dicts = json.loads(i)
            for (k,v) in dicts.items():
                if k == session.session_id:
                    r.lrem(sessions, 0, json.dumps({k:v}))
    except Exception as e:
        print(e)




############### FETCH PRESENT SESSION ##############
'''
THIS FUNCTION WILL FETCH THE PRESENT SESSION
AND PROVIDE HTML CODE TO THE FRONT-END
AND FORNT-END WILL RENDER THIS HTML CODE

frontend ---> present_session ---> backend ---> fetch html_code 
---> frontend ---> render

JS CODE LINE 532 - 553
'''


@router.post("/codegen/session")
async def session(chat_request:ChatHtml):
    try:
        print("current session : {}".format(chat_request.session_id))
        # EXTRACT THE HTML FROM THE PRESENT SESSION
        # SEND IT TO THE FRONTEND 
        htmlcode = r.hget(chat_request.session_id, "html")
        if htmlcode is not None:
            html = htmlcode.decode('utf-8')
        else:
            html = None
        #print("code: ", html)
        return JSONResponse(
            content={"content":html},
            status_code=200
        )
    except Exception as e:
        print(e)
        return JSONResponse(content={"error":str(e)})


################ STORE ALL CONVERSATION #######################

'''
THIS FUNCTION WILL STORE ALL THE CHAT HISTORY
IN THE REDIS DATABASE

DATA STORED

PRESENT_SESSION
TITLE
userText --> question
HTML --> UPDATABLE HTML [IMP DON'T APPEND IT INSTEAD UPDATE THE HTML COLUMN]
TIMESTAMP

MAIN.JS CODE LINE 152 - 167
'''


class Conv(BaseModel):
    session_id: str
    title:str
    userText: str
    html: str
    timestamp: str

def check_session(session_id: str, title: str):
    '''
    check session id and title if it exist in database
    '''
    existing_session = r.hget(session_id,"title")
    if existing_session and existing_session.decode("utf-8") == title:
        return
    else:
        return True
    
# store session
@router.post("/codegen/conv")
async def store_conv(conv: Conv):
    try:
        session_id = conv.session_id
        userText = conv.userText
        html = conv.html
        title = conv.title
        timestamp = conv.timestamp
        if check_session(session_id,title):
            session ={session_id:title} 
            
            r.lpush(sessions, json.dumps(session))
        r.hmset(session_id, {"title": title, "html": html, "time": timestamp, "userText": userText, })
        print("Current session_id is: ",session_id)
    except Exception as e:
        print(e)




################# FETCH ALL SESSION_IDS ON RESTART #############


@router.post("/codegen/fetch_session")
async def fetch_session(session_id:ChatHtml):
    try:
        datalist = []
        retrieved_data = r.lrange(sessions, 0, -1) 
        html = None
        for i in retrieved_data:
            dicts = json.loads(i)
            datalist.append(dicts)
            for (k,v) in dicts.items():
                if k == session_id.session_id:
                    htmlcode = r.hget(session_id.session_id, "html")
                    if htmlcode is not None:
                        html = htmlcode.decode('utf-8')
        print("datalist: ",datalist)
        return JSONResponse(
            content={"content":datalist, "html":html}
        )
    except Exception as e:
        print(e)

