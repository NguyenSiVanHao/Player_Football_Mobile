import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import Icon from "react-native-vector-icons/FontAwesome";
import { useFavorite } from "./FavoriteContext"; // Đường dẫn đúng với project của bạn
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

export default function DetailScreen({ route }) {
  const { player } = route.params;
  const { favoriteIds, toggleFavorite } = useFavorite();
  const [selectedStar, setSelectedStar] = useState(null);
  const navigation = useNavigation();

  const handleMinutes = (player) => {
    const h = Math.floor(player.MinutesPlayed / 60);
    const m = player.MinutesPlayed % 60;
    return h + " h " + m + " m";
  };

  const handleCaptain = (player) => {
    if (player.isCaptain === true) {
      return <Text style={styles.captain}>Captain</Text>;
    }
    return null;
  };

  const handleStar = (rating) => "⭐".repeat(rating);

  const feedbackCountByStar = useMemo(() => {
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    if (player.feedbacks && player.feedbacks.length > 0) {
      player.feedbacks.forEach((fb) => {
        if (counts[fb.rating] !== undefined) counts[fb.rating]++;
      });
    }
    return counts;
  }, [player.feedbacks]);

  const filteredFeedbacks = useMemo(() => {
    if (!selectedStar) return player.feedbacks || [];
    return (player.feedbacks || []).filter((fb) => fb.rating === selectedStar);
  }, [player.feedbacks, selectedStar]);

  return (
    <>
      <View style={styles.headerRow}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.arrowBtn}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Player detail</Text>
        <View style={{ width: 40 }} />
      </View>
      <ScrollView style={styles.container}>
        <View style={styles.card}>
          <Image source={{ uri: player.image }} style={styles.image} />
          <TouchableOpacity
            style={styles.heartIcon}
            onPress={() => toggleFavorite(player.id)}
          >
            <Icon
              name={favoriteIds.includes(player.id) ? "heart" : "heart-o"}
              size={24}
              color={favoriteIds.includes(player.id) ? "#e74c3c" : "#bbb"}
            />
          </TouchableOpacity>
          <Text style={styles.team}>{player.team}</Text>
          <Text style={styles.name}>{player.playerName}</Text>
          {handleCaptain(player)}
          <View style={styles.infoRow}>
            <Text style={styles.label}>Year of Birth:</Text>
            <Text style={styles.value}>{player.YoB}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Position:</Text>
            <Text style={styles.value}>{player.position}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Minutes Played:</Text>
            <Text style={styles.value}>{handleMinutes(player)}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Passing Accuracy:</Text>
            <Text style={styles.value}>{player.PassingAccuracy}</Text>
          </View>
        </View>

        <Text style={styles.feedbackHeader}>Feedbacks</Text>
        <ScrollView
          horizontal
          style={styles.ratingBar}
          showsHorizontalScrollIndicator={false}
        >
          <TouchableOpacity
            style={[
              styles.starFilter,
              selectedStar === null && styles.starFilterSelected,
            ]}
            onPress={() => setSelectedStar(null)}
          >
            <Text style={styles.starFilterText}>
              All ({player.feedbacks ? player.feedbacks.length : 0})
            </Text>
          </TouchableOpacity>
          {[5, 4, 3, 2, 1].map((star) => (
            <TouchableOpacity
              key={star}
              style={[
                styles.starFilter,
                selectedStar === star && styles.starFilterSelected,
              ]}
              onPress={() => setSelectedStar(star)}
            >
              <Text style={styles.starFilterText}>
                {star}⭐ ({feedbackCountByStar[star]})
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        {filteredFeedbacks.length > 0 ? (
          filteredFeedbacks.map((fb, index) => (
            <View key={index} style={styles.feedbackCard}>
              <Text style={styles.feedbackRating}>{handleStar(fb.rating)}</Text>
              <Text style={styles.feedbackComment}>"{fb.comment}"</Text>
              <View style={styles.feedbackFooter}>
                <Text style={styles.feedbackAuthor}>{fb.author}</Text>
                <Text style={styles.feedbackDate}>{fb.date}</Text>
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.noFeedback}>No feedback yet.</Text>
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f4f6fb",
    padding: 16,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#4a90e2",
    height: 90,
    paddingTop: 40,
    paddingHorizontal: 0,
    justifyContent: "space-between",
  },
  arrowBtn: {
    width: 40,
    alignItems: "flex-start",
    justifyContent: "center",
    paddingLeft: 10,
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 24,
    fontWeight: "bold",
    color: "white",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    elevation: 5,
    alignItems: "center",
  },
  image: {
    width: 160,
    height: 160,
    borderRadius: 80,
    marginBottom: 16,
    borderWidth: 3,
    borderColor: "#4a90e2",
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
  team: {
    fontSize: 16,
    color: "#4a90e2",
    fontWeight: "bold",
    marginBottom: 4,
    letterSpacing: 1,
  },
  name: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#222",
    marginBottom: 8,
    textAlign: "center",
  },
  captain: {
    backgroundColor: "#ffe082",
    color: "#b8860b",
    fontWeight: "bold",
    alignSelf: "center",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 8,
    fontSize: 16,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginBottom: 6,
    paddingHorizontal: 8,
  },
  label: {
    color: "#888",
    fontSize: 15,
    fontWeight: "500",
  },
  value: {
    color: "#333",
    fontSize: 15,
    fontWeight: "bold",
  },
  feedbackHeader: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#4a90e2",
    marginBottom: 12,
    marginLeft: 4,
  },
  feedbackCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  feedbackRating: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#f5a623",
    marginBottom: 4,
  },
  feedbackComment: {
    fontSize: 15,
    fontStyle: "italic",
    color: "#444",
    marginBottom: 8,
  },
  feedbackFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  feedbackAuthor: {
    fontSize: 13,
    color: "#4a90e2",
    fontWeight: "bold",
  },
  feedbackDate: {
    fontSize: 13,
    color: "#888",
  },
  noFeedback: {
    color: "#aaa",
    fontStyle: "italic",
    textAlign: "center",
    marginTop: 8,
    fontSize: 15,
  },
  ratingBar: {
    flexDirection: "row",
    marginBottom: 12,
    paddingVertical: 4,
  },
  starFilter: {
    backgroundColor: "#eee",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 6,
    marginRight: 8,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  starFilterSelected: {
    backgroundColor: "#ffe082",
    borderColor: "#f5a623",
  },
  starFilterText: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#444",
  },
});
