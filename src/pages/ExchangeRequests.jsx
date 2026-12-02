
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./ExchangeRequests.css";

function ExchangeRequests() {
    const navigate = useNavigate();

    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    const [showConfirm, setShowConfirm] = useState(false);
    const [clearType, setClearType] = useState("");
    const [popupMessage, setPopupMessage] = useState("");
    const [showMessage, setShowMessage] = useState(false);

    const token = localStorage.getItem("access_token");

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

            console.log("Exchange Requests:", data);

            if (response.ok) {
                setRequests(
                    Array.isArray(data) ? data : data.results || []
                );
            } else {
                setPopupMessage("Unable to load requests!");
                setShowMessage(true);
            }
        } catch (error) {
            console.error(error);
            setPopupMessage("Something went wrong!");
            setShowMessage(true);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, []);

    const updateRequest = async (id, status) => {
        try {
            const response = await fetch(
                `http://127.0.0.1:8000/timebank/exchange-requests/${id}/update/`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({ status }),
                }
            );

            if (response.ok) {
                setPopupMessage(`Request ${status} successfully!`);
                setShowMessage(true);
                await fetchRequests();
            } else {
                const data = await response.json();
                setPopupMessage(
                    data.detail || JSON.stringify(data)
                );
                setShowMessage(true);
            }
        } catch (error) {
            console.error(error);
            setPopupMessage("Something went wrong!");
            setShowMessage(true);
        }
    };

    // Separate sent and received requests
    const sentRequests = requests.filter(
        (item) => item.is_sent === true
    );

    const receivedRequests = requests.filter(
        (item) => item.is_sent === false
    );

    const renderRequest = (request, isReceived) => (
        <div className="exchange-card" key={request.id}>
            <h3>
                {request.skill_title || `Skill #${request.skill}`}
            </h3>

            <p>
                <strong>
                    {isReceived ? "Requested By:" : "Requested To:"}
                </strong>{" "}
                {isReceived
                    ? request.requester_username
                    : request.skill_owner_username}
            </p>

            <p>
                <strong>Hours:</strong> {request.requested_hours}
            </p>

            <p>
                <strong>Message:</strong> {request.message}
            </p>

            <span className={`request-status ${request.status?.toLowerCase()}`}>
                {request.status}
            </span>

            {isReceived && request.status === "Pending" && (
                <div className="request-actions">
                    <button
                        onClick={() =>
                            updateRequest(request.id, "Accepted")
                        }
                        className="accept-btn"
                    >
                        Accept
                    </button>

                    <button
                        onClick={() =>
                            updateRequest(request.id, "Rejected")
                        }
                        className="reject-btn"
                    >
                        Reject
                    </button>
                </div>
            )}
        </div>
    );

    const clearRequests = (type) => {
        setClearType(type);
        setShowConfirm(true);
    };

    const confirmClear = async () => {
        try {
            const response = await fetch(
                `http://127.0.0.1:8000/timebank/exchange-requests/clear/${clearType}/`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.ok) {
                setShowConfirm(false);
                await fetchRequests();

                setPopupMessage(
                    `${clearType} requests cleared successfully!`
                );
            } else {
                setShowConfirm(false);
                setPopupMessage("Unable to clear requests!");
            }

            setShowMessage(true);
        } catch (error) {
            console.error(error);
            setShowConfirm(false);
            setPopupMessage("Something went wrong!");
            setShowMessage(true);
        }
    };

    return (
        <div className="exchange-container">

            <div className="exchange-header">
                <div>
                    <h1>Exchange Requests</h1>
                    <p>Manage your skill exchange requests</p>
                </div>

                <button
                    className="exchange-back-btn"
                    onClick={() => navigate("/dashboard")}
                >
                    Back to Dashboard
                </button>
            </div>

            {loading ? (
                <p className="exchange-loading">
                    Loading requests...
                </p>
            ) : (
                <>
                    {/* Sent Requests */}
                    <section className="request-section">
                        <div className="section-heading">
                            <h2>Sent Requests</h2>

                            <button
                                className="clear-btn"
                                onClick={() => clearRequests("sent")}
                                disabled={sentRequests.length === 0}
                            >
                                Clear Sent Request
                            </button>
                        </div>

                        <div className="exchange-grid">
                            {sentRequests.length > 0 ? (
                                sentRequests.map((request) =>
                                    renderRequest(request, false)
                                )
                            ) : (
                                <p>No sent requests found.</p>
                            )}
                        </div>
                    </section>

                    {/* Received Requests */}
                    <section className="request-section">
                        <div className="section-heading">
                            <h2>Received Requests</h2>

                            <button
                                className="clear-btn"
                                onClick={() => clearRequests("received")}
                                disabled={receivedRequests.length === 0}
                            >
                                Clear Received Request
                            </button>
                        </div>

                        <div className="exchange-grid">
                            {receivedRequests.length > 0 ? (
                                receivedRequests.map((request) =>
                                    renderRequest(request, true)
                                )
                            ) : (
                                <p>No received requests found.</p>
                            )}
                        </div>
                    </section>
                </>
            )}

            {/* Confirmation Popup */}
            {showConfirm && (
                <div className="popup-overlay">
                    <div className="custom-popup">
                        <h2>Confirm Clear</h2>

                        <p>
                            Are you sure you want to clear all{" "}
                            {clearType} requests?
                        </p>

                        <div className="popup-actions">
                            <button
                                className="popup-cancel"
                                onClick={() => setShowConfirm(false)}
                            >
                                Cancel
                            </button>

                            <button
                                className="popup-confirm"
                                onClick={confirmClear}
                            >
                                Yes, Clear
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Success / Error Popup */}
            {showMessage && (
                <div className="popup-overlay">
                    <div className="custom-popup">
                        <h2>Notification</h2>

                        <p>{popupMessage}</p>

                        <button
                            className="popup-ok"
                            onClick={() => setShowMessage(false)}
                        >
                            OK
                        </button>
                    </div>
                </div>
            )}

        </div>
    );
}

export default ExchangeRequests;
