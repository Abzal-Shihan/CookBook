function RecipeReviews({ reviews = [], compact = false }) {
  if (!reviews.length) {
    return <p className="reviews-empty">No reviews yet.</p>;
  }

  return (
    <ul className={`review-list${compact ? " review-list-compact" : ""}`}>
      {reviews.map((review) => (
        <li className="review-item" key={review._id}>
          <div className="review-byline">
            <strong>{review.user?.name || "A home cook"}</strong>
            <span>{review.rating}/5</span>
          </div>
          <p>{review.comment}</p>
          {review.createdAt && (
            <time dateTime={review.updatedAt || review.createdAt}>
              {new Date(review.updatedAt || review.createdAt).toLocaleDateString()}
            </time>
          )}
        </li>
      ))}
    </ul>
  );
}

export default RecipeReviews;
