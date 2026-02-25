/**
 * React Native PokeAPI Demo
 *
 * This application demonstrates:
 * - Local authentication using AsyncStorage
 * - Conditional data fetching from PokeAPI
 * - Local persistence of Pokémon data
 * - Offline-first loading strategy
 *
 * The Pokémon data is fetched only once and reused
 * from local storage on subsequent app loads.
 * 
 * Date: 2/24/26
 * Author: Ulises Josue Quevedo Hernandez
 */

import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Button,
  FlatList,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Main application component.
 *
 * Controls authentication flow and Pokémon data lifecycle.
 *
 * @component
 */
export default function App() {
  const [isAuth, setIsAuth] = useState(false);
  const [pokemons, setPokemons] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  /**
   * Checks if the user is already authenticated locally.
   *
   * Reads the authentication flag from AsyncStorage and
   * restores the session if present.
   *
   * @async
   * @function checkAuth
   * @returns {Promise<void>}
   */
  const checkAuth = async () => {
    try {
      const auth = await AsyncStorage.getItem("isAuth");
      if (auth === "true") {
        setIsAuth(true);
        loadPokemons();
      }
    } catch (error) {
      console.log("Auth check error:", error);
    }
  };

  /**
   * Handles the local login process.
   *
   * Stores an authentication flag in AsyncStorage and
   * triggers Pokémon loading.
   *
   * @async
   * @function handleLogin
   * @returns {Promise<void>}
   */
  const handleLogin = async () => {
    try {
      await AsyncStorage.setItem("isAuth", "true");
      setIsAuth(true);
      loadPokemons();
    } catch (error) {
      console.log("Login error:", error);
    }
  };

  /**
   * Loads Pokémon data using a persistence-first strategy.
   *
   * Flow:
   * 1. Checks AsyncStorage for existing Pokémon data
   * 2. If found → loads locally
   * 3. If not → fetches from API and persists
   *
   * Ensures the API is called only once.
   *
   * @async
   * @function loadPokemons
   * @returns {Promise<void>}
   */
  const loadPokemons = async () => {
    setLoading(true);

    try {
      const stored = await getPokemonsFromStorage();

      if (stored) {
        console.log("Loaded from storage ✅");
        setPokemons(stored);
      } else {
        console.log("Fetching from API 🌐");
        const data = await fetchPokemonsFromAPI();
        setPokemons(data);
        await savePokemonsToStorage(data);
      }
    } catch (error) {
      console.log("Load error:", error);
    }

    setLoading(false);
  };

  /**
   * Fetches Pokémon data from the public PokeAPI.
   *
   * Retrieves the first 20 Pokémon.
   *
   * @async
   * @function fetchPokemonsFromAPI
   * @returns {Promise<Array>} List of Pokémon objects
   */
  const fetchPokemonsFromAPI = async () => {
    const response = await fetch(
      "https://pokeapi.co/api/v2/pokemon?limit=20"
    );
    const json = await response.json();
    return json.results;
  };

  /**
   * Persists Pokémon data locally using AsyncStorage.
   *
   * Serializes the array to avoid future API calls.
   *
   * @async
   * @function savePokemonsToStorage
   * @param {Array} data - Pokémon list to persist
   * @returns {Promise<void>}
   */
  const savePokemonsToStorage = async (data) => {
    await AsyncStorage.setItem("pokemons", JSON.stringify(data));
  };

  /**
   * Retrieves persisted Pokémon data from AsyncStorage.
   *
   * @async
   * @function getPokemonsFromStorage
   * @returns {Promise<Array|null>}
   */
  const getPokemonsFromStorage = async () => {
    const data = await AsyncStorage.getItem("pokemons");
    return data ? JSON.parse(data) : null;
  };

  // 🔐 LOGIN SCREEN
  if (!isAuth) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Login</Text>
        <Button title="Ingresar" onPress={handleLogin} />
      </View>
    );
  }

  // ⏳ LOADING
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>Loading Pokémon...</Text>
      </View>
    );
  }

  // 📋 LIST
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pokémon List</Text>
      <FlatList
        data={pokemons}
        keyExtractor={(item) => item.name}
        renderItem={({ item }) => (
          <Text style={styles.item}>{item.name}</Text>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 40,
    paddingTop: 60,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    marginBottom: 20,
    fontWeight: "bold",
  },
  item: {
    fontSize: 18,
    paddingVertical: 5,
  },
});