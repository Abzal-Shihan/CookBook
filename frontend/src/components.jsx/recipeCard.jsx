import { useNavigate } from "react-router-dom";
import { useState } from "react";
import Reveal from "./Reveal";
import RecipeReviews from "./RecipeReviews";

function RecipeCard({
  recipe,
  showActions = false,
  showReviews = false,
  isFavorite = false,
  favoriteDisabled = false,
  isAuthenticated = false,
  onToggleFavorite,
  onDelete
}) {
  const navigate = useNavigate();
  const [favoritePending, setFavoritePending] = useState(false);

  async function handleToggleFavorite() {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    if (favoriteDisabled || favoritePending || !onToggleFavorite) {
      return;
    }

    setFavoritePending(true);
    try {
      await onToggleFavorite(recipe._id);
    } catch (error) {
      alert(
        error.response?.data?.message ||
        error.message ||
        "Unable to update favorites"
      );
    } finally {
      setFavoritePending(false);
    }
  }

  return (
    <Reveal>
      <article className="recipe-card">
        <span className="recipe-category">{recipe.category || "Recipe"}</span>
        <button
          className={`button button-secondary recipe-favorite-button${isFavorite ? " is-favorite" : ""}`}
          type="button"
          aria-label={isFavorite
            ? `Remove ${recipe.title} from favorites`
            : `Add ${recipe.title} to favorites`}
          aria-pressed={isFavorite}
          aria-busy={favoritePending}
          title={isFavorite ? "Remove from favorites" : "Add to favorites"}
          disabled={favoriteDisabled || favoritePending}
          onClick={handleToggleFavorite}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" />
          </svg>
        </button>
        <h2>{recipe.title}</h2>
        {recipe.description && (
          <p className="recipe-card-description">{recipe.description}</p>
        )}
        <div className="recipe-meta">
          {recipe.cookingTime && <span>{recipe.cookingTime} min</span>}
          {recipe.servings && <span>{recipe.servings} servings</span>}
          <span>By {recipe.createdBy?.name || "A home cook"}</span>
          <span>{recipe.reviews?.length || 0} reviews</span>
        </div>
        {showReviews && (
          <section className="recipe-card-reviews" aria-label={`Reviews for ${recipe.title}`}>
            <h3>Reviews</h3>
            <RecipeReviews reviews={recipe.reviews} compact />
          </section>
        )}
        <div className="recipe-card-footer">
          {showActions && (
            <div className="recipe-card-actions">
              <button
                className="button button-secondary"
                onClick={() => navigate(`/edit-recipe/${recipe._id}`)}
              >
                Edit
              </button>
              <button
                className="button button-danger"
                onClick={() => onDelete(recipe._id)}
              >
                Delete
              </button>
            </div>
          )}
          <button
            className="button recipe-open-button"
            type="button"
            aria-label={`View ${recipe.title}`}
            title="View recipe"
            onClick={() => navigate(`/recipes/${recipe._id}`)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12h14m-6-6 6 6-6 6" />
            </svg>
          </button>
        </div>
      </article>
    </Reveal>
  );
}

export default RecipeCard;
