import { useQuery } from "@tanstack/react-query";
import { getRecipes } from "../services/recipeServices";

function useRecipes() {

  const { data: recipes = [], isLoading, error } = useQuery({
    queryKey: ["recipes"],
    queryFn: getRecipes
  });

  return {
    recipes,
    loading: isLoading,
    error: error
      ? error.response?.data?.message ||
        error.message ||
        "An error occurred while fetching recipes."
      : ""
  };
}


export default useRecipes;