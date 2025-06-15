import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  StatusBar,
  Platform,
} from "react-native";

import Card from "./components/Card";

import { VITE_DOTNET_API_IP, VITE_DOTNET_API_PORT } from "@env";

const backendIp = VITE_DOTNET_API_IP || "localhost";
const backendPort = VITE_DOTNET_API_PORT || "5065";
const url = `http://${backendIp}:${backendPort}/api`;

type CardType = {
  id: string;
  title: string;
  content: string;
};

export default function App() {
  const [cards, setCards] = useState<CardType[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");

  useEffect(() => {
    fetch(`${url}/Cards`)
      .then((res) => res.json())
      .then((data: CardType[]) => setCards(data))
      .catch((err) => {
        console.error("Failed to fetch cards:", err);
        setCards([]);
      });
  }, []);

  const handleCreateSubmit = async () => {
    if (!newTitle.trim() || !newContent.trim()) return;

    try {
      const res = await fetch(`${url}/cards`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle, content: newContent }),
      });

      if (!res.ok) throw new Error("Create failed");

      const createdCard: CardType = await res.json();
      setCards([...cards, createdCard]);
      setNewTitle("");
      setNewContent("");
      setIsCreating(false);
    } catch (error) {
      console.error("Failed to create card:", error);
      Alert.alert("Error", "Failed to create card");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`${url}/cards/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");

      setCards(cards.filter((card) => card.id !== id));
    } catch (error) {
      console.error("Failed to delete card:", error);
      Alert.alert("Error", "Failed to delete card");
    }
  };

  const handleEditSave = async (id: string, newContent: string) => {
    const cardToUpdate = cards.find((c) => c.id === id);
    if (!cardToUpdate) return;

    cardToUpdate.content = newContent;

    try {
      const res = await fetch(`${url}/cards/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cardToUpdate),
      });

      if (!res.ok) throw new Error("Update failed");

      setCards([...cards]);
    } catch (error) {
      console.error("Failed to update card:", error);
      Alert.alert("Error", "Failed to update card");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity
        style={styles.createButton}
        onPress={() => setIsCreating(true)}
      >
        <Text style={styles.createButtonText}>Create New Card</Text>
      </TouchableOpacity>

      {isCreating && (
        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="Title"
            value={newTitle}
            onChangeText={setNewTitle}
          />
          <TextInput
            style={styles.input}
            placeholder="Content"
            value={newContent}
            onChangeText={setNewContent}
            multiline
          />
          <View style={styles.formButtons}>
            <Button title="Create" onPress={handleCreateSubmit} />
            <Button
              title="Cancel"
              color="gray"
              onPress={() => setIsCreating(false)}
            />
          </View>
        </View>
      )}

      <FlatList
        data={cards}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Card
            id={item.id}
            title={item.title}
            content={item.content}
            onDelete={() => handleDelete(item.id)}
            onSave={(newContent: string) => handleEditSave(item.id, newContent)}
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
    paddingHorizontal: 16,
    backgroundColor: "#f3f4f6",
  },
  createButton: {
    backgroundColor: "#10b981",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 16,
    marginTop: 10,
    ...Platform.select({
      web: {
        boxShadow: "0px 2px 5px rgba(16, 185, 129, 0.5)",
      },
    }),
  },
  createButtonText: {
    color: "white",
    fontSize: 16,
  },
  form: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    ...Platform.select({
      web: {
        boxShadow: "0px 2px 8px rgba(0,0,0,0.1)",
      },
    }),
  },
  input: {
    borderColor: "#ccc",
    borderWidth: 1,
    padding: 10,
    marginBottom: 12,
    borderRadius: 6,
  },
  formButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
});
