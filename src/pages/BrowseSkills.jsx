
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./BrowseSkills.css";

function BrowseSkills() {
    const navigate = useNavigate();

    const [skills, setSkills] = useState([]);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");

    const [selectedSkill, setSelectedSkill] = useState(null);
    const [modalMode, setModalMode] = useState("");

    const [requestedSkillIds, setRequestedSkillIds] = useState([]);

    const [requestMessage, setRequestMessage] = useState("");
    const [requestedHours, setRequestedHours] = useState(1);

    const [loading, setLoading] = useState(false);

    const token = localStorage.getItem("access_token");

    // Fetch Skills
    const fetchSkills = async () => {
        try {
            setLoading(true);

            const response = await fetch(
                `http://127.0.0.1:8000/timebank/browse-skills/?search=${search}&category=${category}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await response.json();

            if (response.ok) {
                setSkills(data);
            } else {
                alert("Unable to load skills");
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    // Fetch previously requested skills
    const fetchMyRequests = async () => {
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
                const myRequests = Array.isArray(data)
                    ? data.filter((request) => request.is_sent === true)
                    : (data.results || []).filter(
                        (request) => request.is_sent === true
                    );

                setRequestedSkillIds(
                    myRequests.map((request) => Number(request.skill))
                );
            }
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        fetchSkills();
    }, [search, category]);

    useEffect(() => {
        fetchMyRequests();
    }, []);

    // View Details
    const viewDetails = (skill) => {
        setSelectedSkill(skill);
        setModalMode("details");
    };

    // Open Request Form
    const openRequestForm = (skill) => {
        setSelectedSkill(skill);
        setModalMode("request");
        setRequestMessage("");
        setRequestedHours(1);
    };

    // Send Request
    const sendRequest = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch(
                "http://127.0.0.1:8000/timebank/exchange-requests/",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        skill: selectedSkill.id,
                        message: requestMessage,
                        requested_hours: Number(requestedHours),
                    }),
                }
            );

            const data = await response.json();

            if (response.ok) {
                setRequestedSkillIds((prev) => [
                    ...prev,
                    selectedSkill.id
                ]);

                setModalMode("success");
            } else {
                alert(JSON.stringify(data));
            }
        } catch (error) {
            console.error(error);
            alert("Unable to send request");
        }
    };

    // Close Modal
    const closeModal = () => {
        setSelectedSkill(null);
        setModalMode("");
    };

    return (
        <div className="browse-container">

            {/* Header */}
            <div className="browse-header">
                <div>
                    <h1>Browse Skills</h1>
                    <p>Discover skills offered by other members</p>
                </div>

                <button
                    className="back-btn"
                    onClick={() => navigate("/dashboard")}
                >
                    Back to Dashboard
                </button>
            </div>

            {/* Search and Category */}
            <div className="browse-filters">
                <input
                    type="text"
                    placeholder="Search skills..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                >
                    <option value="">All Categories</option>
                    <option value="Education">Education</option>
                    <option value="Technology">Technology</option>
                    <option value="Design">Design</option>
                    <option value="Cooking">Cooking</option>
                    <option value="Other">Other</option>
                </select>
            </div>

            {/* Skills */}
            {loading ? (
                <p className="loading-text">Loading skills...</p>
            ) : skills.length === 0 ? (
                <p className="empty-text">No skills found.</p>
            ) : (
                <div className="browse-grid">
                    {skills.map((skill) => (
                        <div className="browse-card" key={skill.id}>

                            <span className="category-badge">
                                {skill.category}
                            </span>

                            <h2>{skill.title}</h2>

                            <p className="skill-description">
                                {skill.description}
                            </p>

                            <span className="approved-badge">
                                {skill.status}
                            </span>

                            <div className="browse-card-actions">

                                <button
                                    className="view-btn"
                                    onClick={() => viewDetails(skill)}
                                >
                                    View Details
                                </button>

                                <button
                                    className="request-btn"
                                    onClick={() => openRequestForm(skill)}
                                    disabled={requestedSkillIds.includes(Number(skill.id))}
                                >
                                    {requestedSkillIds.includes(Number(skill.id))
                                        ? "Requested"
                                        : "Request Skill"}
                                </button>

                            </div>

                        </div>
                    ))}
                </div>
            )}

            {/* Modal */}
            {selectedSkill && (
                <div
                    className="skill-modal-overlay"
                    onClick={closeModal}
                >
                    <div
                        className="skill-modal"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <button
                            className="close-modal"
                            onClick={closeModal}
                        >
                            ×
                        </button>

                        {/* Details */}
                        {modalMode === "details" && (
                            <>
                                <h2>Skill Details</h2>

                                <div className="detail-item">
                                    <strong>Skill Name</strong>
                                    <p>{selectedSkill.title}</p>
                                </div>

                                <div className="detail-item">
                                    <strong>Description</strong>
                                    <p>{selectedSkill.description}</p>
                                </div>

                                <div className="detail-item">
                                    <strong>Category</strong>
                                    <p>{selectedSkill.category}</p>
                                </div>

                                <div className="detail-item">
                                    <strong>Skill Owner</strong>
                                    <p>{selectedSkill.owner_username}</p>
                                </div>

                                <div className="detail-item">
                                    <strong>Owner ID</strong>
                                    <p>{selectedSkill.owner_id}</p>
                                </div>

                                <div className="detail-item">
                                    <strong>Owner Role</strong>
                                    <p>{selectedSkill.owner_role}</p>
                                </div>

                                <div className="detail-item">
                                    <strong>Status</strong>
                                    <p>{selectedSkill.status}</p>
                                </div>

                                <button
                                    className="request-btn modal-request-btn"
                                    disabled={requestedSkillIds.includes(Number(selectedSkill.id))}
                                    onClick={() => openRequestForm(selectedSkill)}
                                >
                                    {requestedSkillIds.includes(Number(selectedSkill.id))
                                        ? "Already Requested"
                                        : "Request This Skill"}
                                </button>
                            </>
                        )}

                        {/* Request Form */}
                        {modalMode === "request" && (
                            <>
                                <h2>Send Skill Request</h2>

                                <p className="request-skill-name">
                                    Skill: {selectedSkill.title}
                                </p>

                                <form onSubmit={sendRequest}>

                                    <label>Requested Hours</label>

                                    <input
                                        type="number"
                                        min="1"
                                        value={requestedHours}
                                        onChange={(e) =>
                                            setRequestedHours(e.target.value)
                                        }
                                        required
                                    />

                                    <label>Request Message</label>

                                    <textarea
                                        placeholder="Enter your request message..."
                                        value={requestMessage}
                                        onChange={(e) =>
                                            setRequestMessage(e.target.value)
                                        }
                                        required
                                    />

                                    <button
                                        type="submit"
                                        className="request-btn"
                                    >
                                        Send Request
                                    </button>

                                </form>
                            </>
                        )}

                        {/* Success Popup */}
                        {modalMode === "success" && (
                            <div className="success-popup">
                                <h2>Request Sent!</h2>

                                <p>
                                    Your skill request has been sent successfully.
                                </p>

                                <button
                                    className="request-btn"
                                    onClick={closeModal}
                                >
                                    OK
                                </button>
                            </div>
                        )}

                    </div>
                </div>
            )}

        </div>
    );
}

export default BrowseSkills;
