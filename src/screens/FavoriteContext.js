// FavoriteContext.js
import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const FavoriteContext = createContext();

export const FavoriteProvider = ({ children }) => {
  const [favoriteIds, setFavoriteIds] = useState([]);

  useEffect(() => {
    const loadFavorites = async () => {
      try {
        const data = await AsyncStorage.getItem("favorites");
        if (data) setFavoriteIds(JSON.parse(data));
      } catch (err) {
        console.log("Load favorites error:", err);
      }
    };
    loadFavorites();
  }, []);

  const toggleFavorite = async (playerId) => {
    let newFavorites;
    if (favoriteIds.includes(playerId)) {
      newFavorites = favoriteIds.filter((id) => id !== playerId);
    } else {
      newFavorites = [...favoriteIds, playerId];
    }
    setFavoriteIds(newFavorites);
    await AsyncStorage.setItem("favorites", JSON.stringify(newFavorites));
  };

  const removeFavorite = async (playerId) => {
    const newFavorites = favoriteIds.filter((id) => id !== playerId);
    setFavoriteIds(newFavorites);
    await AsyncStorage.setItem("favorites", JSON.stringify(newFavorites));
  };

  const removeFavorites = async (idsToRemove) => {
    const newFavorites = favoriteIds.filter((id) => !idsToRemove.includes(id));
    setFavoriteIds(newFavorites);
    await AsyncStorage.setItem("favorites", JSON.stringify(newFavorites));
  };

  const removeAllFavorites = async () => {
    setFavoriteIds([]);
    await AsyncStorage.removeItem("favorites");
  };

  return (
    <FavoriteContext.Provider
      value={{
        favoriteIds,
        toggleFavorite,
        removeFavorite,
        removeFavorites,
        removeAllFavorites,
      }}
    >
      {children}
    </FavoriteContext.Provider>
  );
};

export const useFavorite = () => useContext(FavoriteContext);
