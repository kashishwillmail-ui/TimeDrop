
import { Link, useNavigate } from "react-router-dom";
import { useRef, useState } from "react";
import "../App.css";
import API_BASE_URL from "../config";

function CreateTimeDrop() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    recipient: "",
    message: "",
    unlockDate: "",
    unlockTime: "",
  });

  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  // Voice recording states
  const [isRecording, setIsRecording] = useState(false);
  const [audioURL, setAudioURL] = useState("");
  const [audioBlob, setAudioBlob] = useState(null);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  // ================================
  // FORM CHANGE
  // ================================

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // ================================
  // START VOICE RECORDING
  // ================================

  const startRecording = async () => {
    try {
      // Remove previous preview if recording again
      if (audioURL) {
        URL.revokeObjectURL(audioURL);
        setAudioURL("");
        setAudioBlob(null);
      }

      const stream =
        await navigator.mediaDevices.getUserMedia({
          audio: true,
        });

      const mediaRecorder = new MediaRecorder(stream);

      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const mimeType =
          mediaRecorder.mimeType || "audio/webm";

        const blob = new Blob(
          audioChunksRef.current,
          {
            type: mimeType,
          }
        );

        const url = URL.createObjectURL(blob);

        setAudioBlob(blob);
        setAudioURL(url);

        // Turn microphone off
        stream
          .getTracks()
          .forEach((track) => track.stop());
      };

      mediaRecorder.start();

      setIsRecording(true);
      setStatus("");
    } catch (error) {
      console.error("Recording error:", error);

      setStatus(
        "Microphone permission is required to record a voice note."
      );
    }
  };

  // ================================
  // STOP RECORDING
  // ================================

  const stopRecording = () => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  // ================================
  // DELETE RECORDING
  // ================================

  const deleteRecording = () => {
    if (audioURL) {
      URL.revokeObjectURL(audioURL);
    }

    setAudioURL("");
    setAudioBlob(null);
    audioChunksRef.current = [];
  };

  // ================================
  // CREATE TIMEDROP
  // ================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    if (isRecording) {
      setStatus(
        "Please stop the voice recording before sealing."
      );
      return;
    }

    const unlockAt = new Date(
      `${formData.unlockDate}T${formData.unlockTime}`
    );

    if (
      Number.isNaN(unlockAt.getTime()) ||
      unlockAt <= new Date()
    ) {
      setStatus(
        "Please choose a future date and time."
      );
      return;
    }

    setLoading(true);
    setStatus("Sealing your TimeDrop... 🔒");

    try {
      // FormData is required because we are uploading audio
      const submitData = new FormData();

      submitData.append("title", formData.title);
      submitData.append(
        "recipientEmail",
        formData.recipient
      );
      submitData.append(
        "message",
        formData.message
      );
      submitData.append(
        "unlockAt",
        unlockAt.toISOString()
      );

      // Add voice recording only when one exists
      if (audioBlob) {
        const extension =
          audioBlob.type.includes("mp4")
            ? "m4a"
            : audioBlob.type.includes("ogg")
            ? "ogg"
            : "webm";

        submitData.append(
          "voiceNote",
          audioBlob,
          `voice-note.${extension}`
        );
      }

      const response = await fetch(
        `${API_BASE_URL}/api/timedrops`,
        {
          method: "POST",

          headers: {
            Authorization: `Bearer ${token}`,
          },

          body: submitData,
        }
      );

      const data = await response.json();

      if (response.ok) {
        setStatus(
          "TimeDrop sealed successfully 🔒✨"
        );

        if (audioURL) {
          URL.revokeObjectURL(audioURL);
        }

        setTimeout(() => {
          navigate("/dashboard");
        }, 1200);
      } else {
        setStatus(
          data.message ||
            "Could not create TimeDrop"
        );

        if (response.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");

          setTimeout(() => {
            navigate("/login");
          }, 1000);
        }
      }
    } catch (error) {
      console.error(
        "Create TimeDrop error:",
        error
      );

      setStatus(
        "Cannot connect to server. Please check that the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-page">
      {/* NAVBAR */}

      <nav className="create-nav">
        <Link
          to="/dashboard"
          className="back-link"
        >
          ← Dashboard
        </Link>

        <Link
          to="/"
          className="dashboard-logo"
        >
          ⏳ TimeDrop
        </Link>

        <span className="secure-text">
          🔒 Private & Secure
        </span>
      </nav>

      <main className="create-container">
        {/* HEADING */}

        <div className="create-heading">
          <p>CREATE A NEW TIMEDROP</p>

          <h1>
            What should the future remember?
          </h1>

          <span>
            Write something today and choose
            when it should return.
          </span>
        </div>

        <form
          className="create-form"
          onSubmit={handleSubmit}
        >
          {/* 01 TITLE */}

          <div className="create-section">
            <div className="section-number">
              01
            </div>

            <div className="section-content">
              <h2>Name your TimeDrop</h2>

              <p>
                Give this memory a title.
              </p>

              <input
                type="text"
                name="title"
                placeholder="e.g. To my future self"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* 02 RECIPIENT */}

          <div className="create-section">
            <div className="section-number">
              02
            </div>

            <div className="section-content">
              <h2>Who is it for?</h2>

              <p>
                Enter the email of the person
                who should receive it.
              </p>

              <input
                type="email"
                name="recipient"
                placeholder="future@example.com"
                value={formData.recipient}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* 03 MESSAGE */}

          <div className="create-section">
            <div className="section-number">
              03
            </div>

            <div className="section-content">
              <h2>Write your message</h2>

              <p>
                Say whatever you want the
                future to remember.
              </p>

              <textarea
                name="message"
                placeholder="Dear future me..."
                rows="7"
                value={formData.message}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* 04 VOICE TIMEDROP */}

          <div className="create-section">
            <div className="section-number">
              04
            </div>

            <div className="section-content">
              <h2>Add your voice</h2>

              <p>
                Record something they can hear
                when this TimeDrop unlocks.
              </p>

              <div className="upload-box">
                <div className="upload-icon">
                  🎙️
                </div>

                <strong>
                  Record a Voice TimeDrop
                </strong>

                <span>
                  Say something your future
                  should hear.
                </span>

                {!isRecording &&
                  !audioURL && (
                    <button
                      type="button"
                      className="new-drop-btn"
                      onClick={
                        startRecording
                      }
                    >
                      🎙️ Start Recording
                    </button>
                  )}

                {isRecording && (
                  <>
                    <p>
                      🔴 Recording...
                    </p>

                    <button
                      type="button"
                      className="new-drop-btn"
                      onClick={
                        stopRecording
                      }
                    >
                      ⏹ Stop Recording
                    </button>
                  </>
                )}

                {audioURL && (
                  <>
                    <p>
                      ✨ Your voice note is
                      ready
                    </p>

                    <audio
                      controls
                      src={audioURL}
                    >
                      Your browser does not
                      support audio.
                    </audio>

                    <button
                      type="button"
                      className="logout-btn"
                      onClick={
                        deleteRecording
                      }
                    >
                      🗑️ Delete & Record Again
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* 05 UNLOCK DATE */}

          <div className="create-section">
            <div className="section-number">
              05
            </div>

            <div className="section-content">
              <h2>Choose the moment</h2>

              <p>
                When should this TimeDrop
                unlock?
              </p>

              <div className="date-time-grid">
                <div>
                  <label>
                    Unlock date
                  </label>

                  <input
                    type="date"
                    name="unlockDate"
                    value={
                      formData.unlockDate
                    }
                    onChange={
                      handleChange
                    }
                    required
                  />
                </div>

                <div>
                  <label>
                    Unlock time
                  </label>

                  <input
                    type="time"
                    name="unlockTime"
                    value={
                      formData.unlockTime
                    }
                    onChange={
                      handleChange
                    }
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          {/* STATUS */}

          {status && (
            <p
              style={{
                textAlign: "center",
                color: "#b59cff",
                margin: "15px 0",
              }}
            >
              {status}
            </p>
          )}

          {/* SEAL */}

          <div className="seal-area">
            <div>
              <span>Once sealed</span>

              <p>
                Your memory stays locked until
                the moment you chose.
              </p>
            </div>

            <button
              type="submit"
              className="seal-btn"
              disabled={
                loading || isRecording
              }
            >
              {loading
                ? "Sealing..."
                : isRecording
                ? "⏹ Stop recording first"
                : "🔒 Seal TimeDrop"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

export default CreateTimeDrop;