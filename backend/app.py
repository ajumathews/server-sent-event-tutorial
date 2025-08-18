from fastapi import FastAPI
from fastapi.responses import JSONResponse
from fastapi import Body

app = FastAPI()

@app.get("/health")
async def health():
    return JSONResponse(content={"status": "ok"})

# In-memory list to store books
books = []


# Standard RESTful endpoint to add a book
@app.post("/books")
async def create_book(data: dict = Body(...)):
    bookName = data.get("bookName")
    author = data.get("author")
    if not bookName or not author:
        return JSONResponse(content={"error": "Missing bookName or author"}, status_code=400)
    books.append({"bookName": bookName, "author": author})
    return JSONResponse(content={"message": "Book added successfully"})

# Standard RESTful endpoint to get all books
@app.get("/books")
async def get_books():
    return JSONResponse(content={"books": books})
