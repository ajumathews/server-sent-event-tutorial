import { StatusBar } from "expo-status-bar";
import { FlatList, StyleSheet, Text, View } from "react-native";
import React, { useEffect, useState } from "react";

function BooksTable() {
  const [books, setBooks] = useState([]);

  useEffect(() => {
    fetch("http://192.168.1.197:8000/books")
      .then(res => res.json())
      .then(data => setBooks(data.books || []));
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

export default function App() {
  return (
    <View style={styles.container}>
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
