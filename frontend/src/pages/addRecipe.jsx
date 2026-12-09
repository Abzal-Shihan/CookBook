import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createRecipe } from "../services/recipeServices";

function AddRecipe() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "Breakfast",
    cookingTime: "",
    servings: "",
    ingredients: "",
    instructions: ""
  });
  const [error, setError] = useState("");

  function handleChange(event) {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    try {
      const form = event.currentTarget;
      const imageFiles = Array.from(form.elements.images.files);
      const videoFile = form.elements.video.files[0];

      if (imageFiles.length > 2) {
        setError("Choose up to 2 images.");
        return;
      }

      const recipeData = new FormData();
      recipeData.append("title", formData.title);
      recipeData.append("description", formData.description);
      recipeData.append("category", formData.category);
      recipeData.append("cookingTime", formData.cookingTime);
      recipeData.append("servings", formData.servings);
      recipeData.append("ingredients", JSON.stringify(formData.ingredients
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)));
      recipeData.append("instructions", JSON.stringify(formData.instructions
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean)));
      imageFiles.forEach((file) => recipeData.append("images", file));
      if (videoFile) {
        recipeData.append("video", videoFile);
      }

      const response = await createRecipe(recipeData);
      navigate(`/recipes/${response.recipe._id}`);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Unable to add recipe"
      );
    }
  }

  return (
    <main className="page-shell">
      <header className="page-heading">
        <h1>Put it in the cookbook.</h1>
        <p>Save the ingredients and steps that make this one worth sharing.</p>
      </header>

      <form className="form-card" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="title">Recipe name</label>
          <input
            className="field"
            id="title"
            name="title"
            placeholder="e.g. Sunday tomato pasta"
            value={formData.title}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">A little about it</label>
          <textarea
            className="field"
            id="description"
            name="description"
            placeholder="What makes this dish special?"
            value={formData.description}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="category">Category</label>
            <select
              className="field"
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
            >
              <option>Breakfast</option>
              <option>Lunch</option>
              <option>Dinner</option>
              <option>Dessert</option>
              <option>Snack</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="cookingTime">Cooking time (minutes)</label>
            <input
              className="field"
              id="cookingTime"
              type="number"
              name="cookingTime"
              value={formData.cookingTime}
              onChange={handleChange}
              min="1"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="servings">Servings</label>
            <input
              className="field"
              id="servings"
              type="number"
              name="servings"
              value={formData.servings}
              onChange={handleChange}
              min="1"
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="ingredients">Ingredients</label>
          <textarea
            className="field"
            id="ingredients"
            name="ingredients"
            placeholder="Separate each ingredient with a comma"
            value={formData.ingredients}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="instructions">Instructions</label>
          <textarea
            className="field"
            id="instructions"
            name="instructions"
            placeholder={"Write each step on a new line"}
            value={formData.instructions}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-grid media-upload-fields">
          <div className="form-group">
            <label htmlFor="images">Recipe photos</label>
            <input
              className="field file-field"
              id="images"
              name="images"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
            />
            <span className="field-help">Add up to 2 JPEG, PNG, or WebP images. Maximum 50 MB each.</span>
          </div>
          <div className="form-group">
            <label htmlFor="video">Recipe video</label>
            <input
              className="field file-field"
              id="video"
              name="video"
              type="file"
              accept="video/mp4,video/webm,video/quicktime"
            />
            <span className="field-help">Add 1 MP4, WebM, or MOV video. Maximum 50 MB.</span>
          </div>
        </div>

        <button className="button form-submit" type="submit">Save recipe</button>
        {error && <p className="form-error" role="alert">{error}</p>}
      </form>
    </main>
  );
}

export default AddRecipe;
