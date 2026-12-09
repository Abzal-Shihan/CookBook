import { useEffect, useState } from "react";

import {
  getAdminUsers,
  getAdminRecipes,
  deleteAdminUser,
  deleteAdminRecipe
} from "../services/adminService";

function requestAdminData() {
  return Promise.all([
    getAdminUsers(),
    getAdminRecipes()
  ]);
}

function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [recipes, setRecipes] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    requestAdminData()
      .then(([usersData, recipesData]) => {
        if (isMounted) {
          setUsers(usersData);
          setRecipes(recipesData);
        }
      })
      .catch((requestError) => {
        if (isMounted) {
          setError(
            requestError.response?.data?.message ||
            "Unable to load admin data"
          );
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  async function fetchAdminData() {
    try {
      setLoading(true);
      setError("");

      const [usersData, recipesData] = await requestAdminData();

      setUsers(usersData);
      setRecipes(recipesData);
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to load admin data"
      );
    } finally {
      setLoading(false);
    }
  }

  // Delete user
  async function handleDeleteUser(id) {
    const confirmed = window.confirm(
      "Delete this user and all recipes created by them?"
    );

    if (!confirmed) return;

    try {
      const result = await deleteAdminUser(id);

      alert(result.message);

      setUsers(previousUsers =>
        previousUsers.filter(user => user._id !== id)
      );

      // Remove recipes belonging to this user from the page
      setRecipes(previousRecipes =>
        previousRecipes.filter(
          recipe => String(recipe.createdBy?._id) !== String(id)
        )
      );
    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Unable to delete user"
      );
    }
  }

  // Delete recipe
  async function handleDeleteRecipe(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this recipe?"
    );

    if (!confirmed) return;

    try {
      const result = await deleteAdminRecipe(id);

      alert(result.message);

      setRecipes(previousRecipes =>
        previousRecipes.filter(recipe => recipe._id !== id)
      );
    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Unable to delete recipe"
      );
    }
  }

  if (loading) {
    return (
      <main className="page-shell admin-page">
        <section className="admin-message" role="status">
          <span className="admin-message-mark" aria-hidden="true" />
          <p>Loading your admin dashboard...</p>
        </section>
      </main>
    );
  }

  if (error) {
    return (
      <main className="page-shell admin-page">
        <header className="admin-page-header">
          <div>
            <p className="admin-eyebrow">Cookbook administration</p>
            <h1>Admin dashboard</h1>
            <p className="admin-page-description">Manage members and recipes in one place.</p>
          </div>
        </header>
        <section className="admin-message admin-message-error" role="alert">
          <div>
            <h2>Dashboard data is unavailable</h2>
            <p>{error}</p>
          </div>
          <button className="button" onClick={fetchAdminData}>
            Try again
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="page-shell admin-page">
      <header className="admin-page-header">
        <div>
          <p className="admin-eyebrow">Cookbook administration</p>
          <h1>Admin dashboard</h1>
          <p className="admin-page-description">Manage members and recipes in one place.</p>
        </div>
        <button className="button button-secondary admin-refresh-button" onClick={fetchAdminData}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20 7v5h-5M4 17v-5h5m-4.1-3a8 8 0 0 1 13.2-2L20 12M4 12l1.9 5a8 8 0 0 0 13.2-2" />
          </svg>
          Refresh
        </button>
      </header>

      <section className="admin-stat-grid" aria-label="Cookbook totals">
        <article className="admin-stat-card admin-stat-users">
          <div>
            <p className="admin-stat-label">Total users</p>
            <strong>{users.length}</strong>
            <span>Registered members</span>
          </div>
          <span className="admin-stat-mark" aria-hidden="true">U</span>
        </article>
        <article className="admin-stat-card admin-stat-recipes">
          <div>
            <p className="admin-stat-label">Total recipes</p>
            <strong>{recipes.length}</strong>
            <span>Shared with the community</span>
          </div>
          <span className="admin-stat-mark" aria-hidden="true">R</span>
        </article>
      </section>

      <section className="admin-panel">
        <header className="admin-panel-header">
          <div>
            <h2>Members</h2>
            <p>Review accounts and remove members when needed.</p>
          </div>
          <span className="admin-panel-count">{users.length}</span>
        </header>

        {users.length === 0 ? (
          <p className="admin-empty">No members found.</p>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {users.map(user => (
                  <tr key={user._id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`admin-role-badge${user.role === "admin" ? " is-admin" : ""}`}>
                        {user.role}
                      </span>
                    </td>

                    <td>
                      {user.role === "admin" ? (
                        <span className="admin-protected-label">Protected account</span>
                      ) : (
                        <button
                          className="button button-danger admin-action-button"
                          type="button"
                          onClick={() =>
                            handleDeleteUser(user._id)
                          }
                        >
                          Delete user
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="admin-panel">
        <header className="admin-panel-header">
          <div>
            <h2>Recipes</h2>
            <p>Keep the shared recipe collection in good shape.</p>
          </div>
          <span className="admin-panel-count">{recipes.length}</span>
        </header>

        {recipes.length === 0 ? (
          <p className="admin-empty">No recipes found.</p>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Recipe</th>
                  <th>Category</th>
                  <th>Created By</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {recipes.map(recipe => (
                  <tr key={recipe._id}>
                    <td>{recipe.title}</td>
                    <td><span className="recipe-category">{recipe.category}</span></td>
                    <td>
                      {recipe.createdBy?.name || "Unknown"}
                    </td>

                    <td>
                      <button
                        className="button button-danger admin-action-button"
                        type="button"
                        onClick={() =>
                          handleDeleteRecipe(recipe._id)
                        }
                      >
                        Delete recipe
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminDashboard;