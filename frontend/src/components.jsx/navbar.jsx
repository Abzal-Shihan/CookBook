import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/authContext";

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  function closeMenu() {
    setIsMenuOpen(false);
  }

  function handleLogout() {
    closeMenu();
    logout();
    navigate("/login");
  }

  return (
    <header className="site-header">
      <nav
        className={`nav-container${isMenuOpen ? " is-open" : ""}`}
        aria-label="Main navigation"
      >
        <Link className="brand" to="/" aria-label="Cookbook home" onClick={closeMenu}>
          <span className="brand-mark" aria-hidden="true">🍳</span>
          Cookbook
        </Link>

        <button
          className="nav-menu-toggle"
          type="button"
          aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isMenuOpen}
          aria-controls="primary-navigation"
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>

        <div className="nav-links" id="primary-navigation">
          <NavLink to="/" onClick={closeMenu}>Home</NavLink>
          <NavLink to="/recipes" onClick={closeMenu}>Recipes</NavLink>
          {isAuthenticated && (
            <>
              <NavLink to="/my-recipes" onClick={closeMenu}>My recipes</NavLink>
              <NavLink to="/add-recipe" onClick={closeMenu}>Add recipe</NavLink>
              <NavLink to="/favorites" onClick={closeMenu}>Favorites</NavLink>
            </>
          )}
        </div>

        <div className="nav-account">
          {isAuthenticated ? (
            <>
              {user?.role === "admin" ? (
                <Link to="/admin" onClick={closeMenu}>Admin</Link>
              ) : (
                <Link to="/dashboard" onClick={closeMenu}>Dashboard</Link>
              )}
              <span className="nav-user">Hi, {user?.name}</span>
              <button className="nav-button" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" onClick={closeMenu}>Log in</NavLink>
              <Link className="nav-button" to="/register" onClick={closeMenu}>Join us</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
