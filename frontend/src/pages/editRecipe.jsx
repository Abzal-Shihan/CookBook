import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  getRecipeById,
  getRecipeMediaUrl,
  updateRecipe,
  uploadRecipeMedia
} from "../services/recipeServices";

function EditRecipe() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState(null);
  const [error, setError] = useState("");
  const [mediaError, setMediaError] = useState("");
  const [mediaMessage, setMediaMessage] = useState("");

  useEffect(() => {
    async function loadRecipe() {
      try {
        const data = await getRecipeById(id);
        setFormData({
          ...data,
          ingredients: (data.ingredients?.length ? data.ingredients : data.ingrediants || []).join(", "),
          instructions: (data.instructions?.length ? data.instructions : data.instruction || []).join("\n")
        });
      } catch {
        setError("Unable to load recipe");
      }
    }

    loadRecipe();
  }, [id]);

  function handleChange(event) {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value
    });
  }

  async function handleMediaSubmit(event) {
    event.preventDefault();
    setMediaError("");
    setMediaMessage("");

    const form = event.currentTarget;
    const imageFiles = Array.from(form.elements.images.files);
    const videoFile = form.elements.video.files[0];
    const currentImageCount = formData.images?.length || 0;

    if (!imageFiles.length && !videoFile) {
      setMediaError("Choose at least one file to add.");
      return;
    }
    if (currentImageCount + imageFiles.length > 2) {
      setMediaError("A recipe can have up to 2 images in total.");
      return;
    }
    if (formData.video && videoFile) {
      setMediaError("This recipe already has a video.");
      return;
    }

    const mediaData = new FormData();
    imageFiles.forEach((file) => mediaData.append("images", file));
    if (videoFile) {
      mediaData.append("video", videoFile);
    }

    try {
      const response = await uploadRecipeMedia(id, mediaData);
      setFormData((previousData) => ({
        ...previousData,
        images: response.recipe.images,
        video: response.recipe.video
      }));
      setMediaMessage(response.message);
      form.reset();
    } catch (requestError) {
      setMediaError(requestError.response?.data?.message || "Unable to add media");
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    try {
      const updatedData = {
        ...formData,
        cookingTime: Number(formData.cookingTime),
        servings: Number(formData.servings),
        ingredients: formData.ingredients
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        instructions: formData.instructions
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean)
      };

      delete updatedData._id;
      delete updatedData.createdBy;
      delete updatedData.createdAt;
      delete updatedData.updatedAt;
      delete updatedData.__v;
      delete updatedData.images;
      delete updatedData.video;
      delete updatedData.reviews;
      delete updatedData.ingrediants;
      delete updatedData.instruction;

      await updateRecipe(id, updatedData);
      alert("Recipe updated!");
      navigate(`/recipes/${id}`);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Update failed"
      );
    }
  }

  if (!formData) {
    return (
      <main className="page-shell">
        <p
          className={`message-panel${error ? " form-error" : ""}`}
          role={error ? "alert" : "status"}
        >
          {error || "Loading recipe..."}
        </p>
      </main>
    );
  }

  return (
    <main className="page-shell">
      <header className="page-heading">
        <h1>Make it just right.</h1>
        <p>Update the details so your recipe is ready for next time.</p>
      </header>

      <form className="form-card" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="title">Recipe name</label>
          <input
            className="field"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            className="field"
            id="description"
            name="description"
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
            value={formData.instructions}
            onChange={handleChange}
            required
          />
        </div>
        <button className="button form-submit" type="submit">Save changes</button>
        {error && <p className="form-error" role="alert">{error}</p>}
      </form>

      <section className="form-card media-manager" aria-labelledby="media-heading">
        <h2 id="media-heading">Recipe photos and video</h2>
        {(formData.images?.length > 0 || formData.video) && (
          <div className="existing-media">
            {formData.images?.map((image, index) => (
              <img
                key={image}
                src={getRecipeMediaUrl(image)}
                alt={`${formData.title} photo ${index + 1}`}
              />
            ))}
            {formData.video && (
              <video controls preload="metadata">
                <source src={getRecipeMediaUrl(formData.video)} />
                Your browser does not support video playback.
              </video>
            )}
          </div>
        )}
        <p className="field-help">Only you can add media to this recipe. Up to 2 images and 1 video, 50 MB per file.</p>
        <form className="media-upload-form" onSubmit={handleMediaSubmit}>
          <div className="form-grid media-upload-fields">
            <div className="form-group">
              <label htmlFor="edit-images">Add photos</label>
              <input
                className="field file-field"
                id="edit-images"
                name="images"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                disabled={(formData.images?.length || 0) >= 2}
              />
            </div>
            <div className="form-group">
              <label htmlFor="edit-video">Add a video</label>
              <input
                className="field file-field"
                id="edit-video"
                name="video"
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                disabled={Boolean(formData.video)}
              />
            </div>
          </div>
          <button className="button" type="submit">Add media</button>
          {mediaError && <p className="form-error" role="alert">{mediaError}</p>}
          {mediaMessage && <p className="media-success" role="status">{mediaMessage}</p>}
        </form>
      </section>
    </main>
  );
}

export default EditRecipe;
