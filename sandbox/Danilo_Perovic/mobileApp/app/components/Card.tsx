import { useState } from "react";
import { View, Text, TextInput, Button, StyleSheet } from "react-native";

interface CardProps {
  id: string;
  title: string;
  content: string;
  onDelete: () => void;
  onSave: (newContent: string) => void;
}

export default function Card({
  id,
  title,
  content,
  onDelete,
  onSave,
}: CardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(content);

  const handleSave = () => {
    onSave(editedContent);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedContent(content);
    setIsEditing(false);
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      {isEditing ? (
        <TextInput
          style={styles.input}
          multiline
          value={editedContent}
          onChangeText={setEditedContent}
          autoFocus
        />
      ) : (
        <Text style={styles.content}>{content}</Text>
      )}

      <View style={styles.buttons}>
        {isEditing ? (
          <>
            <Button title="Save" onPress={handleSave} color="#10b981" />
            <Button title="Cancel" onPress={handleCancel} color="#6b7280" />
          </>
        ) : (
          <>
            <Button
              title="Edit"
              onPress={() => setIsEditing(true)}
              color="#3b82f6"
            />
            <Button title="Delete" onPress={onDelete} color="#ef4444" />
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
    elevation: 2,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
  },
  content: {
    fontSize: 14,
    marginBottom: 12,
  },
  input: {
    fontSize: 14,
    borderColor: "#ccc",
    borderWidth: 1,
    padding: 8,
    marginBottom: 12,
    borderRadius: 6,
    textAlignVertical: "top",
  },
  buttons: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
});
