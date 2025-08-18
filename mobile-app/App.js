import { StatusBar } from "expo-status-bar";
import { FlatList, StyleSheet, Text, View, TextInput, TouchableOpacity, TouchableWithoutFeedback, Keyboard } from "react-native";
import React, { useEffect, useState } from "react";

import EventSource from "react-native-event-source";

function BooksTable() {
  const [books, setBooks] = useState([]);
  const evtSourceRef = React.useRef(null);

  const fetchBooks = () => {
    fetch("http://192.168.1.197:8000/books")
      .then(res => res.json())
      .then(data => setBooks(data.books || []));
  };

  useEffect(() => {
    fetchBooks();
    evtSourceRef.current = new EventSource("http://192.168.1.197:8000/events");
    evtSourceRef.current.onmessage = event => {
      if (event.data === "book_added") {
        fetchBooks();
      }
    };
    return () => {
      if (evtSourceRef.current) evtSourceRef.current.close();
    };
  }, []);

  const renderItem = ({ item }) => (
    <View style={styles.row}>
      <Text style={styles.cell}>{item.bookName}</Text>
      <Text style={styles.cell}>{item.author}</Text>
    </View>
  );

  return (
    <View style={styles.table}>
      <View style={styles.header}>
        <Text style={[styles.cell, styles.headerCell]}>Book Name</Text>
        <Text style={[styles.cell, styles.headerCell]}>Author</Text>
      </View>
      <FlatList data={books} renderItem={renderItem} keyExtractor={(item, idx) => idx.toString()} />
    </View>
  );
}

function AddBookForm({ onBookAdded }) {
  const [bookName, setBookName] = useState("");
  const [author, setAuthor] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    setError("");
    try {
      const res = await fetch("http://192.168.1.197:8000/books", {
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
        if (onBookAdded) onBookAdded();
      }
    } catch (err) {
      setError("Network error");
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.form}>
        <View style={styles.formGroup}>
          <Text>Book Name:</Text>
          <TextInput style={styles.input} value={bookName} onChangeText={setBookName} placeholder="Enter book name" />
        </View>
        <View style={styles.formGroup}>
          <Text>Author:</Text>
          <TextInput style={styles.input} value={author} onChangeText={setAuthor} placeholder="Enter author" />
        </View>
        <TouchableOpacity style={styles.button} onPress={handleSubmit}>
          <Text style={styles.buttonText}>Add Book</Text>
        </TouchableOpacity>
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>
    </TouchableWithoutFeedback>
  );
}

export default function App() {
  return (
    <View style={styles.container}>
      <AddBookForm />
      <BooksTable />
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 40
  },
  form: {
    margin: 16,
    padding: 16,
    backgroundColor: "#fafafa",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    width: "90%"
  },
  formGroup: {
    marginBottom: 12
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 4,
    padding: 8,
    marginTop: 4
  },
  button: {
    backgroundColor: "#007bff",
    padding: 12,
    borderRadius: 4,
    alignItems: "center"
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold"
  },
  error: {
    color: "red",
    marginTop: 8
  },
  table: {
    margin: 16,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 4,
    backgroundColor: "#fff",
    width: "90%"
  },
  header: {
    flexDirection: "row",
    backgroundColor: "#f0f0f0",
    borderBottomWidth: 1,
    borderColor: "#ccc"
  },
  headerCell: {
    fontWeight: "bold"
  },
  row: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderColor: "#eee"
  },
  cell: {
    flex: 1,
    padding: 12
  }
});
