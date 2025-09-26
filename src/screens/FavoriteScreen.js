import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Image,
  TouchableOpacity,
  TextInput,
  Alert,
} from "react-native";
import axios from "axios";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useFavorite } from "./FavoriteContext"; // Đường dẫn đúng

const FavoriteScreen = () => {
  const { favoriteIds, removeFavorite, removeFavorites, removeAllFavorites } =
    useFavorite();
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();
  const [search, setSearch] = useState("");
  const [multiSelectMode, setMultiSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);

  const fetchPlayers = async () => {
    try {
      const res = await axios.get(
        "https://68552b926a6ef0ed66318bb5.mockapi.io/api/v1/player"
      );
      setPlayers(res.data);
    } catch (e) {
      console.error("Failed to fetch players:", e);
      setPlayers([]);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchPlayers().then(() => setLoading(false));
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchPlayers();
    }, [])
  );


  //search 
  const favoritePlayers = players.filter((player) =>
    favoriteIds.includes(player.id)
  );

  const filteredPlayers =
    favoritePlayers.length > 1 && search // chỉ cho search nếu có 2 item trở lên
      ? favoritePlayers.filter(
          (player) =>
            player.playerName.toLowerCase().includes(search.toLowerCase()) ||
            player.team.toLowerCase().includes(search.toLowerCase())
        )
      : favoritePlayers;

  // chọn nhiều cầu thủ
  const toggleSelection = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const confirmRemove = (playerId) => {
    Alert.alert(
      "Confirm",
      "Do you want to remove out favorite list?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "OK", onPress: () => removeFavorite(playerId) },
      ],
      { cancelable: true }
    );
  };

  //xóa nhiều
  const confirmRemoveMultiple = () => {
    Alert.alert(
      "Confirm",
      `Remove ${selectedIds.length} selected players from favorites?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "OK",
          onPress: () => {
            removeFavorites(selectedIds); // Gọi 1 lần duy nhất!
            setMultiSelectMode(false);
            setSelectedIds([]);
          },
        },
      ],
      { cancelable: true }
    );
  };

  // xóa tất cả
  const renderDeleteAllHeader = () => {
    if (favoritePlayers.length === 0) {return null}
    else if (favoritePlayers.length > 1) {
    return (
      <TouchableOpacity
        style={styles.deleteAllBtn}
        onPress={() => {
          Alert.alert(
            "Confirm",
            "Remove ALL players from favorites?",
            [
              { text: "Cancel", style: "cancel" },
              {
                text: "OK",
                onPress: () => removeAllFavorites(),
              },
            ],
            { cancelable: true }
          );
        }}
      >
        <Text style={styles.deleteAllText}>Delete All</Text>
      </TouchableOpacity>
    );
  }
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      {multiSelectMode ? (
        <TouchableOpacity
          style={styles.checkbox}
          onPress={() => toggleSelection(item.id)}
        >
          <View
            style={[
              styles.checkboxBox,
              selectedIds.includes(item.id) && styles.checkboxBoxSelected,
            ]}
          >
            {selectedIds.includes(item.id) && (
              <Text style={styles.checkboxTick}>✓</Text>
            )}
          </View>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          style={styles.removeBtn}
          onPress={() => confirmRemove(item.id)}
        >
          <Text style={styles.removeText}>🗑️</Text>
        </TouchableOpacity>
      )}
      <TouchableOpacity
        style={{ flex: 1 }}
        onLongPress={() => {
          setMultiSelectMode(true);
          setSelectedIds([item.id]);
        }}
        onPress={() => {
          if (multiSelectMode) {
            toggleSelection(item.id);
          } else {
            navigation.navigate("Detail", { player: item });
          }
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Image source={{ uri: item.image }} style={styles.image} />
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{item.playerName}</Text>
            <Text style={styles.team}>Team: {item.team}</Text>
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Favorite Players</Text>
      {multiSelectMode && (
        <View style={styles.multiDeleteBar}>
          <Text style={{ fontSize: 16 }}>{selectedIds.length} selected</Text>
          <TouchableOpacity
            style={styles.multiDeleteBtn}
            onPress={confirmRemoveMultiple}
            disabled={selectedIds.length === 0}
          >
            <Text style={styles.multiDeleteText}>Delete</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.multiDeleteCancel}
            onPress={() => {
              setMultiSelectMode(false);
              setSelectedIds([]);
            }}
          >
            <Text style={{ color: "#4a90e2", fontWeight: "bold" }}>Cancel</Text>
          </TouchableOpacity>
        </View>
      )}

      {favoritePlayers.length > 1 && (
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search player name..."
            value={search}
            onChangeText={setSearch}
            placeholderTextColor="#888"
          />
        </View>
      )}

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#4a90e2"
          style={{ marginTop: 40 }}
        />
      ) : favoritePlayers.length === 0 ? (
        <Text style={{ textAlign: "center", marginTop: 40, color: "#888" }}>
          No favorite players found.
        </Text>
      ) : (
        <FlatList
          data={filteredPlayers}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          ListHeaderComponent={renderDeleteAllHeader}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f4f6fb" },
  header: {
    backgroundColor: "#4a90e2",
    height: 90,
    fontSize: 24,
    fontWeight: "bold",
    paddingTop: 40,
    textAlign: "center",
    color: "white",
  },
  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
    position: "relative",
    paddingRight: 32,
  },
  image: {
    width: 64,
    height: 64,
    borderRadius: 32,
    marginRight: 14,
    borderWidth: 2,
    borderColor: "#4a90e2",
  },
  name: { fontSize: 18, fontWeight: "bold" },
  team: { color: "#4a90e2", fontSize: 15 },
  searchContainer: {
    marginBottom: 12,
  },
  searchInput: {
    backgroundColor: "#fff",
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    color: "#222",
  },
  removeBtn: {
    position: "absolute",
    top: 8,
    right: 8,
    zIndex: 2,
    padding: 4,
    backgroundColor: "#ffeaea",
    borderRadius: 16,
    marginTop: 17,
  },
  removeText: {
    fontSize: 18,
    color: "#e74c3c",
  },
  checkbox: {
    marginRight: 10,
    marginLeft: 0,
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxBox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "#bbb",
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxBoxSelected: {
    borderColor: "#4a90e2",
    backgroundColor: "#4a90e2",
  },
  checkboxTick: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  multiDeleteBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffeaea",
    padding: 10,
    justifyContent: "space-between",
  },
  multiDeleteBtn: {
    backgroundColor: "#e74c3c",
    borderRadius: 8,
    paddingHorizontal: 18,
    paddingVertical: 6,
    marginLeft: 10,
  },
  multiDeleteText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  multiDeleteCancel: {
    marginLeft: 10,
  },
  deleteAllBtn: {
    backgroundColor: "#e74c3c",
    padding: 10,
    borderRadius: 8,
    alignSelf: "flex-end",
    marginBottom: 10,
    marginTop: 10,
    marginRight: 8,
  },
  deleteAllText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
});

export default FavoriteScreen;
