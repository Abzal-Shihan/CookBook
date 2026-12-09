import { Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";

const NavBar = lazy(() => import("./components.jsx/navbar"));
const Home = lazy(() => import("./pages/home"));
const Recipes = lazy(() => import("./pages/recipes"));
const Login = lazy(() => import("./pages/login"));
const Register = lazy(() => import("./pages/register"));
const RecipesDetails = lazy(() => import("./pages/recipesDetails"));
const Dashboard = lazy(() => import("./pages/dashboard"));
import AdminRoute from "./routes/adminRoutes";
import api from "./services/api";
const AddRecipe = lazy(() => import("./pages/addRecipe"));
const EditRecipe = lazy(() => import("./pages/editRecipe"));
const MyRecipes = lazy(() => import("./pages/myRecipes"));
const Favorites = lazy(() => import("./pages/favorites"));

const AdminDashboard = lazy(() => import("./pages/adminDashboard"));


import ProtectedRoute from "./routes/protectedRoutes";
function App(){
  return (
    <div className="app-shell">
      <NavBar />
      <Suspense fallback={<h2>Loading...</h2>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/recipes" element={<Recipes />} />
          <Route path="/recipes/:id" element={<RecipesDetails />} />
          <Route path="/my-recipes" element={<ProtectedRoute><MyRecipes /></ProtectedRoute>}/>
        <Route path="/add-recipe" element={<ProtectedRoute><AddRecipe/></ProtectedRoute>} />
        <Route path="/edit-recipe/:id" element={<ProtectedRoute><EditRecipe/></ProtectedRoute>}/>
        <Route path="/favorites" element={<ProtectedRoute><Favorites/></ProtectedRoute>}/>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={
          <ProtectedRoute><Dashboard /></ProtectedRoute>
        }  />
        <Route path="/admin" element={
          <AdminRoute><AdminDashboard /></AdminRoute>
        }  />
      </Routes>
      </Suspense >
    </div>
  );
}
export default App;