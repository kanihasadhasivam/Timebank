
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./ClassSessions.css";

const ClassSessions = () => {
    const navigate = useNavigate();

    const [sessions, setSessions] = useState([]);
    const [exchangeRequests, setExchangeRequests] = useState([]);

    const [form, setForm] = useState({
        exchange_request: "",
        title: "",
        description: "",
        class_mode: "Google Meet",
        scheduled_date: "",
        scheduled_time: "",
        duration: "",
        meeting_link: "",
        meeting_id: "",
        zoom_passcode: "",
    });

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    const token = localStorage.getItem("access_token");

    useEffect(() => {
        fetchSessions();
        fetchExchangeRequests();
    }, []);

    // Fetch Class Sessions
    const fetchSessions = async () => {
        try {
            const response = await fetch(
                "http://127.0.0.1:8000/timebank/class-sessions/",
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await response.json();

            if (response.ok) {
                setSessions(Array.isArray(data) ? data : []);
            }
        } catch (error) {
            console.error("Error fetching sessions:", error);
        }
    };

    // Fetch Accepted Exchange Requests
    const fetchExchangeRequests = async () => {
        try {
            const response = await fetch(
                "http://127.0.0.1:8000/timebank/exchange-requests/",
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await response.json();

            if (response.ok) {
                const acceptedRequests = Array.isArray(data)
                    ? data.filter(
                        (request) => request.status === "Accepted"
                    )
                    : [];

                setExchangeRequests(acceptedRequests);
            }
        } catch (error) {
            console.error("Error fetching requests:", error);
        }
    };

    // Handle Input Changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // Handle Class Mode
    const handleModeChange = (e) => {
        const mode = e.target.value;

        setForm((prev) => ({
            ...prev,
            class_mode: mode,
            meeting_link: "",
            zoom_passcode: "",
        }));
    };

    // Schedule Class
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (form.class_mode === "Zoom") {
            const hasLink = form.meeting_link.trim() !== "";

            const hasMeetingDetails =
                form.meeting_id.trim() !== "" &&
                form.zoom_passcode.trim() !== "";

            if (!hasLink && !hasMeetingDetails) {
                setMessage(
                    "Enter Zoom Meeting Link OR Meeting ID with Passcode."
                );
                return;
            }
        }

        setLoading(true);
        setMessage("");

        const payload = {
            exchange_request: form.exchange_request,
            title: form.title,
            description: form.description,
            class_mode: form.class_mode,
            scheduled_date: form.scheduled_date,
            scheduled_time: form.scheduled_time,
            duration: form.duration,
            meeting_link: form.meeting_link,
        };

        if (form.class_mode === "Zoom") {
            payload.zoom_passcode = form.zoom_passcode;
        }

        try {
            const response = await fetch(
                "http://127.0.0.1:8000/timebank/class-sessions/",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify(payload),
                }
            );

            const data = await response.json();

            if (response.ok) {
                setMessage("Class session created successfully!");

                setForm({
                    exchange_request: "",
                    title: "",
                    description: "",
                    class_mode: "Google Meet",
                    scheduled_date: "",
                    scheduled_time: "",
                    duration: "",
                    meeting_link: "",
                    zoom_passcode: "",
                });

                fetchSessions();
            } else {
                console.error(data);

                setMessage(
                    data.detail ||
                    data.message ||
                    JSON.stringify(data) ||
                    "Failed to create class session."
                );
            }
        } catch (error) {
            console.error("Error creating session:", error);
            setMessage("Something went wrong.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="class-sessions-page">

            <div className="class-sessions-container">

                {/* Back to Dashboard */}

                <button
                    className="back-dashboard-btn"
                    onClick={() => navigate("/dashboard")}
                >
                    ← Back to Dashboard
                </button>

                <h1>Class Sessions</h1>

                <p className="page-description">
                    Schedule and manage your service classes.
                </p>

                {message && (
                    <div className="session-message">
                        {message}
                    </div>
                )}

                {/* Schedule Class Form */}

                <div className="schedule-class-section">

                    <h2>Schedule a Class</h2>

                    <form onSubmit={handleSubmit}>

                        <label>Exchange Request</label>

                        <select
                            name="exchange_request"
                            value={form.exchange_request}
                            onChange={handleChange}
                            required
                        >
                            <option value="">
                                Select Accepted Exchange Request
                            </option>

                            {exchangeRequests.map((request) => (
                                <option
                                    key={request.id}
                                    value={request.id}
                                >
                                    {request.skill_title
                                        ? `${request.skill_title} - ${request.requester_username}`
                                        : `Request #${request.id}`}
                                </option>
                            ))}
                        </select>

                        <label>Class Title</label>

                        <input
                            type="text"
                            name="title"
                            value={form.title}
                            onChange={handleChange}
                            placeholder="Enter class title"
                            required
                        />

                        <label>Description</label>

                        <textarea
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            placeholder="Enter class description"
                            rows="4"
                            required
                        />

                        <label>Class Mode</label>

                        <select
                            name="class_mode"
                            value={form.class_mode}
                            onChange={handleModeChange}
                            required
                        >
                            <option value="Google Meet">
                                Google Meet
                            </option>

                            <option value="Zoom">
                                Zoom
                            </option>
                        </select>

                        {/* Google Meet Fields */}

                        {form.class_mode === "Google Meet" && (
                            <>
                                <label>Google Meet Link</label>

                                <input
                                    type="url"
                                    name="meeting_link"
                                    value={form.meeting_link}
                                    onChange={handleChange}
                                    placeholder="Enter Google Meet link"
                                    required
                                />
                            </>
                        )}

                        {/* Zoom Fields */}


                        {form.class_mode === "Zoom" && (
                            <>
                                <label>Zoom Meeting Link (Optional)</label>

                                <input
                                    type="url"
                                    name="meeting_link"
                                    value={form.meeting_link}
                                    onChange={handleChange}
                                    placeholder="Enter Zoom meeting link"
                                />

                                <p>OR enter Meeting ID and Passcode</p>

                                <label>Meeting ID</label>

                                <input
                                    type="text"
                                    name="meeting_id"
                                    value={form.meeting_id}
                                    onChange={handleChange}
                                    placeholder="Enter Zoom Meeting ID"
                                />

                                <label>Meeting Passcode</label>

                                <input
                                    type="text"
                                    name="zoom_passcode"
                                    value={form.zoom_passcode}
                                    onChange={handleChange}
                                    placeholder="Enter Zoom passcode"
                                />
                            </>
                        )}

                        <label>Scheduled Date</label>

                        <input
                            type="date"
                            name="scheduled_date"
                            value={form.scheduled_date}
                            onChange={handleChange}
                            required
                        />

                        <label>Scheduled Time</label>

                        <input
                            type="time"
                            name="scheduled_time"
                            value={form.scheduled_time}
                            onChange={handleChange}
                            required
                        />

                        <label>Duration (Hours)</label>

                        <input
                            type="number"
                            name="duration"
                            value={form.duration}
                            onChange={handleChange}
                            min="1"
                            placeholder="Example: 1"
                            required
                        />

                        <button
                            type="submit"
                            disabled={loading}
                        >
                            {loading
                                ? "Scheduling..."
                                : "Schedule Class"}
                        </button>

                    </form>
                </div>

                {/* Scheduled Classes */}

                <div className="sessions-list-section">

                    <h2>Scheduled Classes</h2>

                    {sessions.length === 0 ? (
                        <p className="no-sessions">
                            No class sessions scheduled yet.
                        </p>
                    ) : (

                        <div className="sessions-grid">

                            {sessions.map((session) => (

                                <div
                                    className="session-card"
                                    key={session.id}
                                >

                                    <h3>{session.title}</h3>

                                    <p>
                                        <strong>Description:</strong>{" "}
                                        {session.description}
                                    </p>

                                    <p>
                                        <strong>Mode:</strong>{" "}
                                        {session.class_mode}
                                    </p>

                                    <p>
                                        <strong>Date:</strong>{" "}
                                        {session.scheduled_date}
                                    </p>

                                    <p>
                                        <strong>Time:</strong>{" "}
                                        {session.scheduled_time}
                                    </p>

                                    <p>
                                        <strong>Duration:</strong>{" "}
                                        {session.duration} hour(s)
                                    </p>

                                    {/* Google Meet Join Button */}

                                    {session.class_mode === "Google Meet" &&
                                        session.meeting_link && (

                                            <div className="meeting-info">

                                                <strong>Google Meet</strong>

                                                <a
                                                    href={session.meeting_link}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="join-meeting-btn"
                                                >
                                                    Join Google Meet
                                                </a>

                                            </div>
                                        )}

                                    {/* Zoom Join Button + Passcode */}

                                    {session.class_mode === "Zoom" && (

                                        <div className="meeting-info">

                                            <strong>Zoom Meeting</strong>

                                            {session.meeting_link && (
                                                <a
                                                    href={session.meeting_link}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="join-meeting-btn"
                                                >
                                                    Join Zoom Meeting
                                                </a>
                                            )}

                                            {session.zoom_passcode && (
                                                <p>
                                                    <strong>Passcode:</strong>{" "}
                                                    {session.zoom_passcode}
                                                </p>
                                            )}

                                        </div>
                                    )}

                                </div>
                            ))}

                        </div>
                    )}

                </div>

            </div>

        </div>
    );
};

export default ClassSessions;
