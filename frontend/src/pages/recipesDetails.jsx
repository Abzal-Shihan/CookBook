import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import RecipeReviews from "../components.jsx/RecipeReviews";
import Reveal from "../components.jsx/Reveal";
import { useAuth } from "../context/authContext";
import {
  addRecipeReview,
  getRecipeById,
  getRecipeMediaUrl
} from "../services/recipeServices";

function RecipesDetails() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const [recipe, setRecipe] = useState(null);
  const [error, setError] = useState("");
  const [rating, setRating] = useState("");
  const [comment, setComment] = useState(null);
  const [reviewError, setReviewError] = useState("");
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  useEffect(() => {
    async function fetchRecipe() {
      try {
        const data = await getRecipeById(id);
        setRecipe(data);
      } catch (requestError) {
        setError(
          requestError.response?.data?.message || "Unable to load recipe"
        );
      }
    }

    fetchRecipe();
  }, [id]);

  if (error) {
    return (
      <main className="page-shell">
        <p className="message-panel form-error" role="alert">{error}</p>
        <Link className="back-link" to="/recipes">Back to recipes</Link>
      </main>
    );
  }

  if (!recipe) {
    return (
      <main className="page-shell">
        <p className="message-panel" role="status">Loading recipe...</p>
      </main>
    );
  }

  const currentUserId = user?._id || user?.id;
  const isOwner = String(currentUserId) === String(recipe.createdBy?._id);
  const ownReview = recipe.reviews?.find(
    (review) => String(review.user?._id || review.user) === String(currentUserId)
  );
  const reviewComment = comment ?? ownReview?.comment ?? "";
  const ingredients = recipe.ingredients?.length
    ? recipe.ingredients
    : recipe.ingrediants || [];
  const instructions = recipe.instructions?.length
    ? recipe.instructions
    : recipe.instruction || [];

  async function handleReviewSubmit(event) {
    event.preventDefault();
    setReviewError("");
    setReviewMessage("");
    setReviewSubmitting(true);

    try {
      const response = await addRecipeReview(id, {
        rating: Number(rating || ownReview?.rating || 5),
        comment: reviewComment
      });
      setRecipe((currentRecipe) => ({
        ...currentRecipe,
        reviews: response.reviews
      }));
      setComment(null);
      setRating("");
      setReviewMessage(response.message);
    } catch (requestError) {
      setReviewError(requestError.response?.data?.message || "Unable to save review");
    } finally {
      setReviewSubmitting(false);
    }
  }

  return (
    <main className="page-shell">
      <Reveal className="recipe-detail">
        <header className="recipe-detail-header">
          <span className="recipe-category">{recipe.category || "Recipe"}</span>
          <h1 className="recipe-detail-title">{recipe.title}</h1>
          <p className="recipe-detail-description">{recipe.description}</p>
          <div className="recipe-detail-stats">
            {recipe.cookingTime && <span>{recipe.cookingTime} minutes</span>}
            {recipe.servings && <span>Serves {recipe.servings}</span>}
            <span>By {recipe.createdBy?.name || "A home cook"}</span>
          </div>
        </header>

        {(recipe.images?.length > 0 || recipe.video) && (
          <section className="recipe-media-section" aria-label="Recipe media">
            {recipe.images?.length > 0 && (
              <div className="recipe-gallery">
                {recipe.images.map((image, index) => (
                  <img
                    key={image}
                    src={getRecipeMediaUrl(image)}
                    alt={`${recipe.title} photo ${index + 1}`}
                  />
                ))}
              </div>
            )}
            {recipe.video && (
              <video className="recipe-video" controls preload="metadata">
                <source src={getRecipeMediaUrl(recipe.video)} />
                Your browser does not support video playback.
              </video>
            )}
          </section>
        )}

        <div className="recipe-detail-body">
          <section>
            <h2>Gather</h2>
            <ul className="ingredient-list">
              {ingredients.map((ingredient, index) => (
                <li key={`${ingredient}-${index}`}>{ingredient}</li>
              ))}
            </ul>
          </section>
          <section>
            <h2>Make it</h2>
            <ol className="instruction-list">
              {instructions.map((instruction, index) => (
                <li key={`${instruction}-${index}`}>{instruction}</li>
              ))}
            </ol>
          </section>
        </div>

        <section className="recipe-reviews" aria-labelledby="reviews-heading">
          <header className="reviews-heading">
            <h2 id="reviews-heading">Cook reviews</h2>
            <span>{recipe.reviews?.length || 0}</span>
          </header>
          <RecipeReviews reviews={recipe.reviews} />

          {isAuthenticated && !isOwner ? (
            <form className="review-form" onSubmit={handleReviewSubmit}>
              <h3>{ownReview ? "Update your review" : "Leave a review"}</h3>
              <div className="form-group">
                <label htmlFor="review-rating">Your rating</label>
                <select
                  className="field"
                  id="review-rating"
                  value={rating || String(ownReview?.rating || 5)}
                  onChange={(event) => setRating(event.target.value)}
                >
                  <option value="5">5 - Loved it</option>
                  <option value="4">4 - Really good</option>
                  <option value="3">3 - Good</option>
                  <option value="2">2 - Not for me</option>
                  <option value="1">1 - Needs work</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="review-comment">Your review</label>
                <textarea
                  className="field"
                  id="review-comment"
                  value={reviewComment}
                  onChange={(event) => setComment(event.target.value)}
                  maxLength={1000}
                  placeholder="What should other cooks know?"
                  required
                />
              </div>
              <button className="button" type="submit" disabled={reviewSubmitting}>
                {reviewSubmitting ? "Saving review..." : ownReview ? "Update review" : "Post review"}
              </button>
              {reviewError && <p className="form-error" role="alert">{reviewError}</p>}
              {reviewMessage && <p className="media-success" role="status">{reviewMessage}</p>}
            </form>
          ) : isOwner ? (
            <p className="field-help">You created this recipe, so you can't review it.</p>
          ) : (
            <p className="field-help">
              <Link to="/login">Log in</Link> to leave a review.
            </p>
          )}
        </section>

        <Link className="back-link" to="/recipes">Back to recipes</Link>
      </Reveal>
    </main>
  );
}

export default RecipesDetails;
