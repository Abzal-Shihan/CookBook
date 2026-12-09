import { Link } from "react-router-dom";
import { useAuth } from "../context/authContext";

function Dashboard() {
  const { user } = useAuth();

  return (
    <main className="page-shell">
      <section className="dashboard-panel">
        <p className="hero-kicker">Your kitchen, your collection</p>
        <h1>Welcome, {user?.name || "cook"}.</h1>
        <p>
          Keep your favorite recipes close, add something new, and share the
          dishes that make your table feel like home.
        </p>
        <div className="hero-actions">
          <Link className="button" to="/my-recipes">Open my recipes</Link>
          <Link className="button button-secondary" to="/add-recipe">Add a recipe</Link>
        </div>
      </section>
    </main>
  );
}

export default Dashboard;
