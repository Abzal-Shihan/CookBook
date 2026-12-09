import { useEffect, useState } from "react";
import { useAuth } from "../context/authContext";
import {
  addFavorite,
  getFavorites,
  removeFavorite
} from "../services/recipeServices";

function useFavorites() {
  const { user, isAuthenticated } = useAuth();
  const userId = user?.id || user?._id;
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [loadedUserId, setLoadedUserId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAuthenticated || !userId) {
      return undefined;
    }

    let isActive = true;
    getFavorites()
      .then((favorites) => {
        if (isActive) {
          setFavoriteIds(favorites.filter(Boolean).map((recipe) => recipe._id));
          setError("");
          setLoadedUserId(userId);
        }
      })
      .catch((requestError) => {
        if (isActive) {
          setError(
            requestError.response?.data?.message || "Unable to load favorites"
          );
          setLoadedUserId(userId);
        }
      });

    return () => {
      isActive = false;
    };
  }, [isAuthenticated, userId]);

  async function toggleFavorite(recipeId) {
    const currentlyFavorite = favoriteIds.includes(recipeId);
    const response = currentlyFavorite
      ? await removeFavorite(recipeId)
      : await addFavorite(recipeId);

    setFavoriteIds((previousIds) => (
      currentlyFavorite
        ? previousIds.filter((id) => id !== recipeId)
        : previousIds.includes(recipeId)
          ? previousIds
          : [...previousIds, recipeId]
    ));

    return response.message;
  }

  return {
    favoriteIds: isAuthenticated && loadedUserId === userId ? favoriteIds : [],
    favoritesError: isAuthenticated ? error : "",
    favoritesLoading: isAuthenticated && Boolean(userId) && loadedUserId !== userId,
    isAuthenticated,
    toggleFavorite
  };
}

export default useFavorites;
