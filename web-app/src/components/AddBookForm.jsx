import React, { useState } from "react";

function AddBookForm({ onBookAdded }) {
  const [bookName, setBookName] = useState("");
  const [author, setAuthor] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async e => {
    e.preventDefault();
    setError("");
    const res = await fetch("http://localhost:8000/books", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookName, author })
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Error adding book");
    } else {
      setBookName("");
      setAuthor("");
      onBookAdded();
    }
  };

  return (
    <form className="add-book-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Book Name: </label>
        <input value={bookName} onChange={e => setBookName(e.target.value)} required />
      </div>
      <div className="form-group">
        <label> Author: </label>
        <input value={author} onChange={e => setAuthor(e.target.value)} required />
      </div>
      <button className="submit-btn" type="submit">
        Add Book
      </button>
      {error && <div className="error-message">{error}</div>}
    </form>
  );
}

export default AddBookForm;
