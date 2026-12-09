import api from "./api";

export const getAdminUsers = async () => {
  const response = await api.get("/admin/users");
  return response.data;
};

export const getAdminRecipes = async () => {
  const response = await api.get("/admin/recipes");
  return response.data;
};

export const deleteAdminUser = async (id) => {
  const response = await api.delete(`/admin/users/${id}`);
  return response.data;
};

export const deleteAdminRecipe = async (id) => {
  const response = await api.delete(`/admin/recipes/${id}`);
  return response.data;
};