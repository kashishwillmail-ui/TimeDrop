
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import "../App.css";
import API_BASE_URL from "../config";

function Dashboard() {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;

  const [drops, setDrops] = useState([]);
  const [receivedDrops, setReceivedDrops] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  // Load logged-in user + sent TimeDrops + received TimeDrops
  useEffect(() => {
    const loadDashboard = async () => {
      if (!token) {
        navigate("/login");
        return;
      }

      try {
        // 1. Verify logged-in user
        const userResponse = await fetch(
         `${API_BASE_URL}/api/auth/me`,

          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!userResponse.ok) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login");
          return;
        }

        const userData = await userResponse.json();

        localStorage.setItem(
          "user",
          JSON.stringify(userData.user)
        );

        // 2. Fetch TimeDrops created by logged-in user
        const dropsResponse = await fetch(
         `${API_BASE_URL}/api/timedrops` ,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!dropsResponse.ok) {
          throw new Error("Could not load TimeDrops");
        }

        const dropsData = await dropsResponse.json();

        setDrops(dropsData.timeDrops || []);

        // 3. Fetch TimeDrops received by logged-in user
        const receivedResponse = await fetch(
          `${API_BASE_URL}/api/timedrops/received/all`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (receivedResponse.ok) {
          const receivedData =
            await receivedResponse.json();

          setReceivedDrops(
            receivedData.timeDrops || []
          );
        }
      } catch (error) {
        console.error(
          "Dashboard loading error:",
          error
        );
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [token, navigate]);

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login");
  };

  // Check whether TimeDrop is unlocked
  const isUnlocked = (drop) => {
    return new Date(drop.unlockAt) <= new Date();
  };

  // Stats for TimeDrops created by user
  const lockedDrops = drops.filter(
    (drop) => !isUnlocked(drop)
  );

  const unlockedDrops = drops.filter(
    (drop) => isUnlocked(drop)
  );

  // Decide which TimeDrops should appear
  const filteredDrops =
    filter === "received"
      ? receivedDrops
      : drops.filter((drop) => {
          if (filter === "locked") {
            return !isUnlocked(drop);
          }

          if (filter === "unlocked") {
            return isUnlocked(drop);
          }

          return true;
        });

  // Format unlock date
  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  // Calculate remaining days
  const daysRemaining = (date) => {
    const difference =
      new Date(date).getTime() -
      new Date().getTime();

    if (difference <= 0) {
      return "Ready to open ✨";
    }

    const days = Math.ceil(
      difference / (1000 * 60 * 60 * 24)
    );

    return `${days} day${
      days === 1 ? "" : "s"
    } remaining`;
  };

  return (
    <div className="dashboard-page">
      {/* NAVBAR */}

      <nav className="dashboard-nav">
        <Link
          to="/"
          className="dashboard-logo"
        >
          ⏳ TimeDrop
        </Link>

        <div className="dashboard-user">
          <span>
            Hello, {user?.name || "Traveler"} 👋
          </span>

          <button
            type="button"
            onClick={handleLogout}
            className="logout-btn"
          >
            Logout
          </button>

          <div className="avatar">
            {user?.name
              ? user.name
                  .charAt(0)
                  .toUpperCase()
              : "T"}
          </div>
        </div>
      </nav>

      <main className="dashboard-container">
        {/* HEADER */}

        <div className="dashboard-header">
          <div>
            <p className="dashboard-label">
              YOUR TIMELINE
            </p>

            <h1>Memories across time.</h1>

            <p>
              Everything you've saved for another
              moment.
            </p>
          </div>

          <Link
            to="/create"
            className="new-drop-btn"
          >
            + Create TimeDrop
          </Link>
        </div>

        {/* STATISTICS */}

        <section className="stats-grid">
          <div className="stat-card">
            <span>📦</span>

            <strong>{drops.length}</strong>

            <p>Total Drops</p>
          </div>

          <div className="stat-card">
            <span>🔒</span>

            <strong>
              {lockedDrops.length}
            </strong>

            <p>Locked</p>
          </div>

          <div className="stat-card">
            <span>✨</span>

            <strong>
              {unlockedDrops.length}
            </strong>

            <p>Unlocked</p>
          </div>

          <div className="stat-card">
            <span>💌</span>

            <strong>
              {receivedDrops.length}
            </strong>

            <p>Received</p>
          </div>
        </section>

        {/* TIMEDROPS */}

        <section className="drops-section">
          <div className="section-heading">
            <h2>
              {filter === "received"
                ? "Received TimeDrops"
                : "Your TimeDrops"}
            </h2>

            {/* FILTER BUTTONS */}

            <div className="drop-filters">
              <button
                type="button"
                className={
                  filter === "all"
                    ? "active"
                    : ""
                }
                onClick={() =>
                  setFilter("all")
                }
              >
                All
              </button>

              <button
                type="button"
                className={
                  filter === "locked"
                    ? "active"
                    : ""
                }
                onClick={() =>
                  setFilter("locked")
                }
              >
                Locked
              </button>

              <button
                type="button"
                className={
                  filter === "unlocked"
                    ? "active"
                    : ""
                }
                onClick={() =>
                  setFilter("unlocked")
                }
              >
                Unlocked
              </button>

              <button
                type="button"
                className={
                  filter === "received"
                    ? "active"
                    : ""
                }
                onClick={() =>
                  setFilter("received")
                }
              >
                💌 Received
              </button>
            </div>
          </div>

          {/* LOADING */}

          {loading ? (
            <p>
              Loading your TimeDrops...
            </p>
          ) : filteredDrops.length === 0 ? (
            /* EMPTY STATE */

            <div className="empty-drops">
              <div
                style={{
                  fontSize: "40px",
                }}
              >
                {filter === "received"
                  ? "💌"
                  : "⏳"}
              </div>

              <h3>
                {filter === "received"
                  ? "No received TimeDrops yet."
                  : "No TimeDrops here yet."}
              </h3>

              <p>
                {filter === "received"
                  ? "TimeDrops sent to your email will appear here."
                  : "Send something today that the future can return to you."}
              </p>

              {filter !== "received" && (
                <Link
                  to="/create"
                  className="new-drop-btn"
                >
                  Create your first TimeDrop
                </Link>
              )}
            </div>
          ) : (
            /* TIMEDROP CARDS */

            <div className="drops-grid">
              {filteredDrops.map(
                (drop) => {
                  const unlocked =
                    isUnlocked(drop);

                  const isReceived =
                    filter === "received";

                  return (
                    <Link
                      to={`/drop/${drop._id}`}
                      className={`drop-card ${
                        unlocked
                          ? "unlocked"
                          : "locked"
                      }`}
                      key={drop._id}
                      style={{
                        textDecoration:
                          "none",
                        color: "inherit",
                      }}
                    >
                      <div className="drop-top">
                        <span className="drop-icon">
                          {isReceived
                            ? "💌"
                            : unlocked
                            ? "✨"
                            : "🔒"}
                        </span>

                        <span
                          className={`status ${
                            unlocked
                              ? "unlocked-status"
                              : "locked-status"
                          }`}
                        >
                          {unlocked
                            ? "READY"
                            : "LOCKED"}
                        </span>
                      </div>

                      <h3>
                        {drop.title}
                      </h3>

                      <p>
  {isReceived
    ? `From: ${drop.sender?.name || "Someone"}`
    : `For: ${drop.recipientEmail}`}
</p>
                      <div className="drop-date">
                        <span>
                          {unlocked
                            ? "Unlocked"
                            : "Opens"}
                        </span>

                        <strong>
                          {formatDate(
                            drop.unlockAt
                          )}
                        </strong>
                      </div>

                      <div className="mini-countdown">
                        {daysRemaining(
                          drop.unlockAt
                        )}
                      </div>
                    </Link>
                  );
                }
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Dashboard;