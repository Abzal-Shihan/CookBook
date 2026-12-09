import api from "./api";

const apiOrigin = new URL(api.defaults.baseURL).origin;

export const getRecipeMediaUrl = (mediaPath) => new URL(mediaPath, apiOrigin).toString();

// get all recipes
export const getRecipes = async()=>{
    const response = await api.get(`/recipe`);
    return response.data;
};

// get my recipe
export const getMyRecipes = async () => {
  const response = await api.get("/recipe/my-recipes");
  return response.data;
};

// get single recipe
export const getRecipeById = async(id)=>{
    const response = await api.get(`/recipe/${id}`);
    return response.data;
};

// create recipe
export const createRecipe = async(recipeData)=>{
    const response = await api.post("/recipe", recipeData, {
      headers: { "Content-Type": "multipart/form-data" }
    });
    return response.data;
};

export const uploadRecipeMedia = async(id, mediaData)=>{
    const response = await api.post(`/recipe/${id}/media`, mediaData, {
      headers: { "Content-Type": "multipart/form-data" }
    });
    return response.data;
};

export const addRecipeReview = async(id, reviewData)=>{
    const response = await api.post(`/recipe/${id}/reviews`, reviewData);
    return response.data;
};


// update recipe
export const updateRecipe = async(id, recipeData)=>{
    const response = await api.put(`/recipe/${id}`, recipeData);
    return response.data;
};

// delete recipe
export const deleteRecipe = async(id)=>{
    const response = await api.delete(`/recipe/${id}`);
    return response.data;
};

// *************** Favorite Recipes Services ***************
// GET FAVOURITES

export const getFavorites = async () => {
  const response = await api.get("/recipe/favorites");
  return response.data;
};


// ADD FAVORITE

export const addFavorite = async (id) => {
  const response = await api.post(`/recipe/favorites/${id}`);
  return response.data;
};


// REMOVE FAVORITE

export const removeFavorite = async (id) => {
  const response = await api.delete(`/recipe/favorites/${id}`);
  return response.data;
};