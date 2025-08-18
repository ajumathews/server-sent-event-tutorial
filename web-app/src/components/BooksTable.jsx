import React, { useEffect, useState } from "react";
function BooksTable() {
  const [books, setBooks] = useState([]);

  const fetchBooks = () => {
    fetch("http://localhost:8000/books")
      .then(res => res.json())
      .then(data => setBooks(data.books || []));
  };

  useEffect(() => {
    fetchBooks();
    const evtSource = new EventSource("http://localhost:8000/events");
    evtSource.onmessage = event => {
      if (event.data === "book_added") {
        fetchBooks();
      }
    };
    return () => {
      evtSource.close();
    };
  }, []);

  return (
    <table className="books-table">
      <thead>
        <tr>
          <th>Book Name</th>
          <th>Author</th>
        </tr>
      </thead>
      <tbody>
        {books.map((book, idx) => (
          <tr key={idx}>
            <td>{book.bookName}</td>
            <td>{book.author}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default BooksTable;
