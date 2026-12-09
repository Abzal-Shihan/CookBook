import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getFavorites,
  removeFavorite
} from "../services/recipeServices";

function Favorites() {

  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  // FETCH FAVOURITES

  useEffect(() => {

    async function fetchFavorites() {

      try {
        const data = await getFavorites();

        // Remove any null values in case a recipe
        // was deleted from the database.
        setFavorites(data.filter(Boolean));

      } catch (error) {
        setError(
          error.response?.data?.message ||
          "Unable to load favourites"
        );

      } finally {
        setLoading(false);
      }
    }

    fetchFavorites();

  }, []);

  // REMOVE FAVORITE

  async function handleRemoveFavorite(id) {

    const confirmRemove = window.confirm(
      "Remove this recipe from your favourites?"
    );

    if (!confirmRemove) return;

    try {

      await removeFavorite(id);

      setFavorites((previousFavorites) =>
        previousFavorites.filter(
          (recipe) => recipe._id !== id
        )
      );

    } catch (error) {

      alert(
        error.response?.data?.message ||
        "Unable to remove favourite"
      );

    }
  }

  // LOADING

  return (
    <main className="page-shell">
      <header className="page-heading">
        <h1>Your saved favorites.</h1>
        <p>Keep the recipes you love close for the next time you cook.</p>
      </header>

      {loading ? (
        <p className="message-panel" role="status">Loading favorites...</p>
      ) : error ? (
        <p className="message-panel form-error" role="alert">{error}</p>
      ) : favorites.length === 0 ? (
        <section className="empty-state">
          <h2>No favorites yet</h2>
          <p>Save a recipe you love and it will be waiting here.</p>
          <button className="button" onClick={() => navigate("/recipes")}>
            Explore recipes
          </button>
        </section>
      ) : (
        <div className="recipe-grid">
          {favorites.map((recipe) => (
            <article className="recipe-card" key={recipe._id}>
              <span className="recipe-category">{recipe.category || "Recipe"}</span>
              <h2>{recipe.title}</h2>
              <div className="recipe-meta">
                {recipe.cookingTime && <span>{recipe.cookingTime} min</span>}
                <span>By {recipe.createdBy?.name || "A home cook"}</span>
              </div>
              <div className="recipe-card-actions">
                <button
                  className="button"
                  onClick={() => navigate(`/recipes/${recipe._id}`)}
                >
                  View recipe
                </button>
                <button
                  className="button button-secondary"
                  onClick={() => handleRemoveFavorite(recipe._id)}
                >
                  Remove favorite
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

export default Favorites;