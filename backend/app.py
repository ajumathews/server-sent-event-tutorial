from fastapi import FastAPI
from fastapi.responses import JSONResponse
from fastapi import Body
from fastapi.middleware.cors import CORSMiddleware
import asyncio
from fastapi import Request
from fastapi.responses import StreamingResponse

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
books = []
subscribers = set()

async def event_generator():
    queue = asyncio.Queue()
    subscribers.add(queue)
    try:
        while True:
            data = await queue.get()
            yield f"data: {data}\n\n"
    finally:
        subscribers.remove(queue)

@app.get("/events")
async def sse(request: Request):
    async def generator():
        async for event in event_generator():
            yield event
            if await request.is_disconnected():
                break
    return StreamingResponse(generator(), media_type="text/event-stream")

@app.post("/books")
async def create_book(data: dict = Body(...)):
    bookName = data.get("bookName")
    author = data.get("author")
    if not bookName or not author:
        return JSONResponse(content={"error": "Missing bookName or author"}, status_code=400)
    books.append({"bookName": bookName, "author": author})
    for queue in list(subscribers):
        await queue.put("book_added")
    return JSONResponse(content={"message": "Book added successfully"})

@app.get("/books")
async def get_books():
    return JSONResponse(content={"books": books})
