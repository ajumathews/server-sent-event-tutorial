
from fastapi import FastAPI, Body, Request
from fastapi.responses import JSONResponse, StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
import asyncio
import redis.asyncio as redis

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
books = []

# Redis connection (adjust host/port if needed)
redis_client = redis.Redis(host="localhost", port=6379, decode_responses=True)
REDIS_CHANNEL = "book_events"


async def redis_event_generator():
    pubsub = redis_client.pubsub()
    await pubsub.subscribe(REDIS_CHANNEL)
    try:
        async for message in pubsub.listen():
            if message["type"] == "message":
                yield f"data: {message['data']}\n\n"
    finally:
        await pubsub.unsubscribe(REDIS_CHANNEL)
        await pubsub.close()


@app.get("/events")
async def sse(request: Request):
    async def generator():
        async for event in redis_event_generator():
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
    # Publish event to Redis channel
    await redis_client.publish(REDIS_CHANNEL, "book_added")
    return JSONResponse(content={"message": "Book added successfully"})

@app.get("/books")
async def get_books():
    return JSONResponse(content={"books": books})
