import { Link } from "react-router-dom";
import Reveal from "../components.jsx/Reveal";

function Home() {
  return (
    <main className="page-shell home-page">
      <section className="hero">
        <Reveal className="hero-copy">
          <p className="hero-kicker">Good food starts here</p>
          <h1 className="hero-title">Make room for something delicious.</h1>
          <p className="hero-description">
            Find the dishes you’ll come back to, then save your own kitchen
            favorites for everyone to share.
          </p>
          <div className="hero-actions">
            <Link className="button" to="/recipes">Explore recipes</Link>
            <Link className="button button-secondary" to="/register">Share a recipe</Link>
          </div>
        </Reveal>

        <Reveal className="hero-art">
          <span className="hero-steam hero-steam-one" aria-hidden="true" />
          <span className="hero-steam hero-steam-two" aria-hidden="true" />
          <span className="hero-steam hero-steam-three" aria-hidden="true" />
          <div className="hero-plate" role="img" aria-label="Illustration of a colorful meal">
            <div className="hero-meal" />
          </div>
          <span className="hero-note">Made to be shared</span>
        </Reveal>
      </section>

      <Reveal>
        <section className="home-intro">
          <h2 className="section-title">A little inspiration for your table.</h2>
          <p>
            Browse recipes by mood or mealtime, keep your tried-and-true dishes
            close, and discover something new from home cooks who love good food
            as much as you do.
          </p>
        </section>
      </Reveal>

      <Reveal>
        <section className="home-callout">
          <div>
            <h2>Your best recipe deserves a place here.</h2>
            <p>Write it down once. Make it again whenever the craving calls.</p>
          </div>
          <Link className="button" to="/add-recipe">Add your recipe</Link>
        </section>
      </Reveal>
    </main>
  );
}

export default Home;
