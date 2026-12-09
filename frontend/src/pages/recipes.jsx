import { useState } from "react";
import RecipeCard from "../components.jsx/recipeCard";
import useRecipes from "../hooks/useRecipes";
import useFavorites from "../hooks/useFavorites";

function Recipes() {
  const { recipes, loading, error } = useRecipes();
  const {
    favoriteIds,
    favoritesError,
    favoritesLoading,
    isAuthenticated,
    toggleFavorite
  } = useFavorites();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredRecipes = recipes.filter((recipe) => {
    const matchesSearch = recipe.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategory === "All" || recipe.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });



  return (
    <main className="page-shell">
      <header className="page-heading">
        <h1>Find your next favorite.</h1>
        <p>Browse the cookbook and find something worth gathering around.</p>
      </header>

      <div className="recipe-toolbar">
        <input
          className="search-field"
          type="search"
          placeholder="Search recipes by name"
          aria-label="Search recipes by name"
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

      {loading ? (
        <p className="message-panel" role="status">Finding the recipes…</p>
      ) : error ? (
        <p className="message-panel form-error" role="alert">{error}</p>
      ) : filteredRecipes.length ? (
        <div className="recipe-grid">
          {filteredRecipes.map((recipe) => (
            <RecipeCard
              key={recipe._id}
              recipe={recipe}
              isFavorite={favoriteIds.includes(recipe._id)}
              favoriteDisabled={isAuthenticated && (favoritesLoading || Boolean(favoritesError))}
              isAuthenticated={isAuthenticated}
              onToggleFavorite={toggleFavorite}
            />
          ))}
        </div>
      ) : (
        <section className="empty-state">
          <h2>No recipes found</h2>
          <p>Try another title or choose a different category.</p>
        </section>
      )}
    </main>
    
  );
}

export default Recipes;
