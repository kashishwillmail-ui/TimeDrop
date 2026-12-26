import { Link } from "react-router-dom";
import "./App.css";

function home() {
  return (
    <div className="app">

      <nav className="navbar">
        <div className="logo">
          <span className="logo-icon">⌛</span>
          TimeDrop
        </div>

        <div className="nav-links">
          <a href="#how">How it works</a>
          <a href="#about">About</a>
          <Link to="/login" className="login-btn">
  Log in
</Link>
        </div>
      </nav>

      <main className="hero">

        <div className="badge">
          ✦ A message across time
        </div>

        <h1>
          Send something
          <br />
          <span>to the future.</span>
        </h1>

        <p className="subtitle">
          Write a message. Preserve a memory. Choose a moment in the future.
          <br />
          We'll keep it safe until the time is right.
        </p>

        <div className="hero-buttons">
          <Link to="/signup" className="primary-btn">
  Create a TimeDrop →
</Link>

          <button className="secondary-btn">
            See how it works
          </button>
        </div>

        <div className="capsule">

          <div className="lock">🔒</div>

          <p className="capsule-small">
            A TIMEDROP IS WAITING
          </p>

          <h2>For your future self</h2>

          <p className="opens">OPENS IN</p>

          <div className="countdown">

            <div>
              <strong>364</strong>
              <span>DAYS</span>
            </div>

            <div className="separator">:</div>

            <div>
              <strong>08</strong>
              <span>HOURS</span>
            </div>

            <div className="separator">:</div>

            <div>
              <strong>42</strong>
              <span>MIN</span>
            </div>

            <div className="separator">:</div>

            <div>
              <strong>19</strong>
              <span>SEC</span>
            </div>

          </div>

          <p className="unlock-date">
            Unlocks December 21, 2027
          </p>

        </div>

      </main>

    </div>
  );
}

export default home;