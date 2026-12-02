import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./CompleteService.css";

export default function CompleteService() {
    const [requests, setRequests] = useState([]);
    const [codes, setCodes] = useState({});

    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    const navigate = useNavigate();
    const token = localStorage.getItem("access_token");

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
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
                setRequests(
                    Array.isArray(data)
                        ? data
                        : data.results || []
                );
            } else {
                setMessage("Unable to load requests.");
            }
        } catch (error) {
            console.error(error);
            setMessage("Something went wrong.");
        } finally {
            setLoading(false);
        }
    };

    const generateCode = async (id) => {
        try {
            const response = await fetch(
                `http://127.0.0.1:8000/timebank/exchange-requests/${id}/generate-code/`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await response.json();

            if (response.ok) {
                setCodes((prev) => ({
                    ...prev,
                    [id]: data.code,
                }));

                setMessage("Completion code generated.");
            } else {
                setMessage(data.error || "Unable to generate code.");
            }
        } catch (error) {
            console.error(error);
            setMessage("Something went wrong.");
        }
    };
    const completeService = async (id) => {
        try {
            const response = await fetch(
                `http://127.0.0.1:8000/timebank/exchange-requests/${id}/complete/`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await response.json();

            if (response.ok) {
                setMessage("Service completed successfully!");
                fetchRequests();
            } else {
                setMessage(data.error || "Unable to complete service.");
            }
        } catch (error) {
            console.error(error);
            setMessage("Something went wrong.");
        }
    };

    if (loading) {
        return <h3 className="complete-loading">Loading...</h3>;
    }
    const confirmCode = async (id) => {
        try {
            const response = await fetch(
                `http://127.0.0.1:8000/timebank/exchange-requests/${id}/confirm-code/`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await response.json();

            if (response.ok) {
                setMessage("Completion code confirmed!");
                fetchRequests();
            } else {
                setMessage(data.error || "Unable to confirm code.");
            }
        } catch (error) {
            setMessage("Something went wrong.");
        }
    };

    const sentRequests = requests.filter(
        (item) =>
            item.is_sent === true &&
            item.status === "Accepted"
    );

    const receivedRequests = requests.filter(
        (item) =>
            item.is_sent === false &&
            item.status === "Accepted"
    );

    return (
        <div className="complete-container">

            <div className="complete-header">
                <h2>Complete Service</h2>

                <button onClick={() => navigate("/dashboard")}>
                    Back to Dashboard
                </button>
            </div>

            {message && (
                <div className="complete-message">
                    {message}
                </div>
            )}

            {/* REQUESTER SECTION */}

            <section className="service-section">

                <h2>My Requested Services</h2>

                <p className="section-description">
                    Enter the completion code received for your service.
                </p>

                {sentRequests.length === 0 ? (
                    <div className="no-complete-requests">
                        No accepted service requests.
                    </div>
                ) : (
                    <div className="complete-grid">

                        {sentRequests.map((item) => (
                            <div
                                className="complete-card"
                                key={item.id}
                            >

                                <h3>{item.skill_title}</h3>

                                <p>
                                    <strong>Skill Owner:</strong>{" "}
                                    {item.skill_owner_username}
                                </p>

                                <p>
                                    <strong>Hours:</strong>{" "}
                                    {item.requested_hours}
                                </p>

                                <p>
                                    <strong>Status:</strong>{" "}
                                    <span className="accepted-status">
                                        Accepted
                                    </span>
                                </p>

                                {item.completion_code ? (
                                    <div className="generated-code">
                                        <p>Completion Code</p>
                                        <h2>{item.completion_code}</h2>

                                        <button
                                            className="confirm-code-btn"
                                            onClick={() => confirmCode(item.id)}
                                            disabled={item.completion_requested}
                                        >
                                            {item.completion_requested ? "Confirmed" : "OK"}
                                        </button>
                                    </div>
                                ) : (
                                    <p>Waiting for Skill Owner to generate the code...</p>
                                )}

                            </div>
                        ))}

                    </div>
                )}

            </section>

            {/* SERVICE OWNER SECTION */}

            <section className="service-section">

                <h2>Services I Provide</h2>

                <p className="section-description">
                    Generate a completion code for the requester.
                </p>

                {receivedRequests.length === 0 ? (
                    <div className="no-complete-requests">
                        No accepted requests received.
                    </div>
                ) : (
                    <div className="complete-grid">

                        {receivedRequests.map((item) => (
                            <div className="complete-card" key={item.id}>

                                <h3>{item.skill_title}</h3>

                                <p>
                                    <strong>Requester:</strong>{" "}
                                    {item.requester_username}
                                </p>

                                <p>
                                    <strong>Hours:</strong>{" "}
                                    {item.requested_hours}
                                </p>

                                {codes[item.id] || item.completion_code ? (
                                    <div className="generated-code">

                                        <p>Completion Code</p>

                                        <h2>
                                            {codes[item.id] || item.completion_code}
                                        </h2>

                                        {item.completion_requested ? (
                                            <button
                                                className="complete-service-btn"
                                                onClick={() => completeService(item.id)}
                                            >
                                                Complete Service
                                            </button>
                                        ) : (
                                            <p className="waiting-confirmation">
                                                Waiting for requester confirmation...
                                            </p>
                                        )}

                                    </div>
                                ) : (
                                    <button
                                        className="generate-code-btn"
                                        onClick={() => generateCode(item.id)}
                                    >
                                        Generate Code
                                    </button>
                                )}

                            </div>
                        ))}

                    </div>
                )}

            </section>

        </div>
    );
}