import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Image,
  Dimensions,
} from "react-native";
import axios from "axios";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import Icon from "react-native-vector-icons/FontAwesome";
import { useFavorite } from "./FavoriteContext"; // Đường dẫn đúng với project của bạn

export default function HomeScreen() {
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [players, setPlayers] = useState([]);
  const [teams, setTeams] = useState(["ALL"]);
  const [loading, setLoading] = useState(true);
  const screenWidth = Dimensions.get("window").width;
  const cardWidth = (screenWidth - 30) / 2;
  const navigation = useNavigation();

  // Lấy từ context
  const { favoriteIds, toggleFavorite } = useFavorite();

  useEffect(() => {
    fetchPlayers();
  }, []);

  const fetchPlayers = async () => {
    try {
      const res = await axios.get(
        "https://68552b926a6ef0ed66318bb5.mockapi.io/api/v1/player"
      );
      setPlayers(res.data);

      const uniqueTeams = ["ALL", ...new Set(res.data.map((p) => p.team))];
      setTeams(uniqueTeams);

      setLoading(false);
    } catch (err) {
      console.log("Error fetching players:", err);
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchPlayers();
    }, [])
  );

  const handleAge = (player) => {
    const currentDate = new Date();
    const age = currentDate.getFullYear() - player.YoB;
    return age + " years old";
  };

  const handleMinutes = (player) => {
    const h = Math.floor(player.MinutesPlayed / 60);
    const m = player.MinutesPlayed % 60;
    return h + " h " + m + " m";
  };

  const filteredPlayers =
    selectedCategory === "ALL"
      ? players
      : players.filter((player) => player.team === selectedCategory);

  const renderPlayer = ({ item }) => (
    <TouchableOpacity
      onPress={() => navigation.navigate("Detail", { player: item })}
      style={{ flex: 1 }}
      activeOpacity={0.8}
    >
      <View style={[styles.card, { width: cardWidth }]}>
        <TouchableOpacity
          style={styles.heartIcon}
          onPress={(e) => {
            e.stopPropagation();
            toggleFavorite(item.id);
          }}
        >
          <Icon
            name={favoriteIds.includes(item.id) ? "heart" : "heart-o"}
            size={24}
            color={favoriteIds.includes(item.id) ? "#e74c3c" : "#bbb"}
          />
        </TouchableOpacity>
        <Image source={{ uri: item.image }} style={styles.image} />
        <Text style={styles.name}>{item.playerName}</Text>
        <Text style={styles.minute}>{handleAge(item)}</Text>
        <Text style={styles.minute}>Minutes Played: {handleMinutes(item)}</Text>
      </View>
    </TouchableOpacity>
  );

  const getCompanyItemCount = (team) => {
    if (team === "ALL") {
      return players.length;
    }
    return players.filter((player) => player.team === team).length;
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#f2f2f2" }}>
      <Text style={styles.header}>Home Page</Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabContainer}
      >
        {teams.map((team) => (
          <TouchableOpacity
            key={team}
            style={[
              styles.tabItem,
              selectedCategory === team && styles.tabItemSelected,
            ]}
            onPress={() => setSelectedCategory(team)}
          >
            <Text
              style={[
                styles.tabText,
                selectedCategory === team && styles.tabTextSelected,
              ]}
            >
              {team} ({getCompanyItemCount(team)})
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        numColumns={2}
        data={filteredPlayers}
        keyExtractor={(player) => player.id}
        renderItem={renderPlayer}
        contentContainerStyle={styles.listContainer}
        columnWrapperStyle={styles.row}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: "#4a90e2",
    height: 90,
    fontSize: 24,
    fontWeight: "bold",
    paddingTop: 40,
    textAlign: "center",
    color: "white",
  },
  heartIcon: {
    position: "absolute",
    top: 12,
    right: 12,
    zIndex: 2,
    backgroundColor: "rgba(255,255,255,0.8)",
    borderRadius: 16,
    padding: 4,
  },
  tabContainer: {
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  tabItem: {
    height: 40,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
    marginRight: 10,
  },
  tabItemSelected: {
    backgroundColor: "#4a90e2",
  },
  tabText: {
    fontSize: 14,
    color: "#333",
    textAlign: "center",
  },
  tabTextSelected: {
    color: "white",
    fontWeight: "bold",
  },
  listContainer: {
    padding: 10,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 10,
    marginBottom: 15,
    padding: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 5,
    elevation: 3,
  },
  image: {
    width: "100%",
    height: 180,
    borderRadius: 10,
    marginBottom: 10,
  },
  name: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 5,
  },
  minute: {
    fontSize: 14,
    color: "#4a90e2",
  },
  row: {
    justifyContent: "space-between",
    marginBottom: 15,
  },
});
