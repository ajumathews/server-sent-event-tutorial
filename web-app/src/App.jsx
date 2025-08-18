import React, { useState } from "react";
import BooksTable from "./components/BooksTable";
import AddBookForm from "./components/AddBookForm";
import "./components/styles.css";

function App() {
  const [reload, setReload] = useState(false);

  const handleBookAdded = () => {
    setReload(r => !r);
  };

  return (
    <div>
      <AddBookForm onBookAdded={handleBookAdded} />
      <BooksTable key={reload} />
    </div>
  );
}

export default App;
