
import { Link, useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import API_BASE_URL from "../config";
import "../App.css";

function TimeDropDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [drop, setDrop] = useState(null);
  const [unlocked, setUnlocked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [countdown, setCountdown] = useState("");

  const token = localStorage.getItem("token");

  // Enable browser notifications
  const enableNotifications = async () => {
    if (!("Notification" in window)) {
      alert("Notifications are not supported in this browser.");
      return;
    }

    const permission = await Notification.requestPermission();

    if (permission === "granted") {
      new Notification("TimeDrop notifications enabled 🔔", {
        body: "We'll notify you when your TimeDrop is ready.",
      });
    } else {
      alert("Notification permission was not allowed.");
    }
  };

  // Fetch TimeDrop from LIVE backend
  const fetchDrop = async () => {
    if (!token) {
      navigate("/login");
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/timedrops/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Could not load TimeDrop");
        return;
      }

      setDrop(data.timeDrop);
      setUnlocked(data.unlocked);
      setError("");
    } catch (error) {
      console.error(error);
      setError("Cannot connect to server");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDrop();
  }, [id]);

  // Countdown timer
  useEffect(() => {
    if (!drop || unlocked) return;

    let hasRefreshed = false;

    const updateCountdown = () => {
      const difference =
        new Date(drop.unlockAt).getTime() - Date.now();

      if (difference <= 0) {
        setCountdown("Unlocking... ✨");

        if (!hasRefreshed) {
          hasRefreshed = true;

          if (
            "Notification" in window &&
            Notification.permission === "granted"
          ) {
            new Notification("⏳ Your TimeDrop has arrived!", {
              body: `${drop.title} is now ready to open ✨`,
            });
          }

          fetchDrop();
        }

        return;
      }

      const days = Math.floor(
        difference / (1000 * 60 * 60 * 24)
      );

      const hours = Math.floor(
        (difference / (1000 * 60 * 60)) % 24
      );

      const minutes = Math.floor(
        (difference / (1000 * 60)) % 60
      );

      const seconds = Math.floor(
        (difference / 1000) % 60
      );

      setCountdown(
        `${days}d ${hours}h ${minutes}m ${seconds}s`
      );
    };

    updateCountdown();

    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [drop, unlocked]);

  // Format date
  const formatDate = (date) =>
    new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });

  if (loading) {
    return (
      <div className="dashboard-page">
        <p style={{ textAlign: "center", paddingTop: "100px" }}>
          Loading TimeDrop...
        </p>
      </div>
    );
  }

  if (error || !drop) {
    return (
      <div className="dashboard-page">
        <div style={{ textAlign: "center", paddingTop: "100px" }}>
          <h2>{error || "TimeDrop not found"}</h2>
          <Link to="/dashboard">← Back to Dashboard</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <nav className="dashboard-nav">
        <Link to="/dashboard" className="dashboard-logo">
          ← Dashboard
        </Link>

        <Link to="/" className="dashboard-logo">
          ⏳ TimeDrop
        </Link>
      </nav>

      <main
        className="dashboard-container"
        style={{
          maxWidth: "850px",
          textAlign: "center",
          paddingTop: "70px",
        }}
      >
        {!unlocked ? (
          <>
            <div style={{ fontSize: "60px" }}>🔒</div>

            <p className="dashboard-label">
              SEALED IN TIME
            </p>

            <h1>{drop.title}</h1>

            <p>This memory is still waiting for its moment.</p>

            <div
              className="stat-card"
              style={{
                maxWidth: "600px",
                margin: "40px auto",
                padding: "40px",
              }}
            >
              <p>Time remaining</p>

              <strong>{countdown}</strong>

              <p>
                Unlocks on{" "}
                <strong>{formatDate(drop.unlockAt)}</strong>
              </p>
            </div>

            <button
              type="button"
              onClick={enableNotifications}
              className="new-drop-btn"
              style={{ marginBottom: "25px" }}
            >
              🔔 Enable notifications
            </button>

            <p>
              🔐 The message itself has not been sent to your
              browser yet.
            </p>
          </>
        ) : (
          <>
            <div style={{ fontSize: "60px" }}>✨</div>

            <p className="dashboard-label">
              YOUR MOMENT HAS ARRIVED
            </p>

            <h1>{drop.title}</h1>

            <p>
              Sealed until {formatDate(drop.unlockAt)}
            </p>

            <div
              className="drop-card unlocked"
              style={{
                maxWidth: "700px",
                margin: "40px auto",
                textAlign: "left",
                padding: "40px",
              }}
            >
              <span className="status unlocked-status">
                OPENED
              </span>

              <h2 style={{ marginTop: "25px" }}>
                A TimeDrop from {drop.sender?.name || "Someone"}
              </h2>

              <p
                style={{
                  whiteSpace: "pre-wrap",
                  fontSize: "18px",
                  lineHeight: "1.8",
                }}
              >
                {drop.message}
              </p>

              {drop.voiceNote && (
                <div className="voice-note-player">
                  <p>🎙️ A voice from the past</p>

                  <audio
                    controls
                    src={`${API_BASE_URL}${drop.voiceNote}`}
                  >
                    Your browser does not support audio playback.
                  </audio>
                </div>
              )}
            </div>

            <Link to="/dashboard" className="new-drop-btn">
              Return to your timeline
            </Link>
          </>
        )}
      </main>
    </div>
  );
}

export default TimeDropDetail;
