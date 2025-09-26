import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import axios from "axios";

const GOOGLE_API_KEY = "AIzaSyAuEojpHFsiaIOuMH4LtlXMPy1TFrsk8iQ";

export default function AIChatScreen() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMessage = { role: "user", content: input };
    setMessages([...messages, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const res = await axios.post(
        `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${GOOGLE_API_KEY}`,
        {
          contents: [{ parts: [{ text: input }] }],
        }
      );
      const aiText =
        res.data.candidates?.[0]?.content?.parts?.[0]?.text ||
        "Sorry, I didn't get that.";
      setMessages((prev) => [...prev, { role: "ai", content: aiText }]);
    } catch (err) {
      console.log(err.response?.data || err.message);
      setMessages((prev) => [
        ...prev,
        { role: "ai", content: "Error: Could not get response from AI." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#f4f6fb" }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.header}>
        <Text style={styles.headerText}>AI Chat (Gemini)</Text>
      </View>
      <ScrollView
        style={styles.chatContainer}
        contentContainerStyle={{ padding: 16 }}
      >
        {messages.map((msg, idx) => (
          <View
            key={idx}
            style={[
              styles.messageBubble,
              msg.role === "user" ? styles.userBubble : styles.aiBubble,
            ]}
          >
            <Text style={styles.messageText}>{msg.content}</Text>
          </View>
        ))}
        {loading && (
          <ActivityIndicator
            size="small"
            color="#4a90e2"
            style={{ margin: 10 }}
          />
        )}
      </ScrollView>
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={input}
          placeholder="Ask me anything..."
          onChangeText={setInput}
          onSubmitEditing={sendMessage}
          editable={!loading}
        />
        <TouchableOpacity
          style={styles.sendBtn}
          onPress={sendMessage}
          disabled={loading}
        >
          <Text style={styles.sendText}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 90,
    fontSize: 30,
    fontWeight: "bold",
    backgroundColor: "#4a90e2",
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 16,
  },
  headerText: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
  },
  chatContainer: {
    flex: 1,
    backgroundColor: "#f4f6fb",
  },
  messageBubble: {
    marginBottom: 12,
    padding: 12,
    borderRadius: 12,
    maxWidth: "80%",
  },
  userBubble: {
    backgroundColor: "#e1f5fe",
    alignSelf: "flex-end",
  },
  aiBubble: {
    backgroundColor: "#fff",
    alignSelf: "flex-start",
  },
  messageText: {
    fontSize: 16,
    color: "#222",
  },
  inputContainer: {
    flexDirection: "row",
    padding: 10,
    borderTopWidth: 1,
    borderColor: "#e0e0e0",
    backgroundColor: "#fff",
  },
  input: {
    flex: 1,
    fontSize: 16,
    backgroundColor: "#f4f6fb",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    color: "#222",
  },
  sendBtn: {
    backgroundColor: "#4a90e2",
    borderRadius: 8,
    paddingHorizontal: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  sendText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
});
