import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { deleteRecipe, getMyRecipes } from "../services/recipeServices";
import RecipeCard from "../components.jsx/recipeCard";
import useFavorites from "../hooks/useFavorites";

function MyRecipes() {
  const [recipes, setRecipes] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const navigate = useNavigate();
  const {
    favoriteIds,
    favoritesError,
    favoritesLoading,
    isAuthenticated,
    toggleFavorite
  } = useFavorites();

  useEffect(() => {
    async function fetchMyRecipes() {
      try {
        const data = await getMyRecipes();
        setRecipes(data);
      } catch (requestError) {
        setError(
          requestError.response?.data?.message || "Unable to load your recipes"
        );
      } finally {
        setLoading(false);
      }
    }

    fetchMyRecipes();
  }, []);

  async function handleDelete(id) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this recipe?"
    );

    if (!confirmDelete) return;

    try {
      await deleteRecipe(id);
      setRecipes((previousRecipes) =>
        previousRecipes.filter((recipe) => recipe._id !== id)
      );
      alert("Recipe deleted successfully!");
    } catch (deleteError) {
      alert(deleteError.response?.data?.message || "Delete failed");
    }
  }

  const filteredRecipes = recipes.filter((recipe) => {
    const matchesSearch = recipe.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategory === "All" || recipe.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (loading || error) {
    return (
      <main className="page-shell">
        <p className={`message-panel${error ? " form-error" : ""}`} role={error ? "alert" : "status"}>
          {error || "Loading your recipes..."}
        </p>
      </main>
    );
  }

  return (
    <main className="page-shell">
      <header className="page-heading">
        <h1>Your recipe box.</h1>
        <p>Keep your kitchen favorites organized and ready to make again.</p>
      </header>

      <div className="recipe-toolbar">
        <input
          className="search-field"
          type="search"
          placeholder="Search your recipes"
          aria-label="Search your recipes"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />
        <select
          className="filter-select"
          aria-label="Filter recipes by category"
          value={selectedCategory}
          onChange={(event) => setSelectedCategory(event.target.value)}
        >
          <option value="All">All categories</option>
          <option value="Breakfast">Breakfast</option>
          <option value="Lunch">Lunch</option>
          <option value="Dinner">Dinner</option>
          <option value="Snack">Snack</option>
          <option value="Snacks">Snacks</option>
          <option value="Dessert">Dessert</option>
        </select>
      </div>

      {favoritesError && (
        <p className="message-panel form-error" role="alert">{favoritesError}</p>
      )}

      {recipes.length === 0 ? (
        <section className="empty-state">
          <h2>Your recipe box is ready.</h2>
          <p>Add your first recipe and keep a little piece of your kitchen here.</p>
          <button className="button" onClick={() => navigate("/add-recipe")}>
            Add your first recipe
          </button>
        </section>
      ) : filteredRecipes.length ? (
        <div className="recipe-grid">
          {filteredRecipes.map((recipe) => (
            <RecipeCard
              key={recipe._id}
              recipe={recipe}
              showActions
              showReviews
              onDelete={handleDelete}
              isFavorite={favoriteIds.includes(recipe._id)}
              favoriteDisabled={isAuthenticated && (favoritesLoading || Boolean(favoritesError))}
              isAuthenticated={isAuthenticated}
              onToggleFavorite={toggleFavorite}
            />
          ))}
        </div>
      ) : (
        <section className="empty-state">
          <h2>No recipes match that search.</h2>
          <p>Try another title or category to find what you saved.</p>
        </section>
      )}
    </main>
  );
}

export default MyRecipes;
