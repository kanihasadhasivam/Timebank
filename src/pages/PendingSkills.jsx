
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./PendingSkills.css";

export default function PendingSkills() {
    const [skills, setSkills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const navigate = useNavigate();
    const token = localStorage.getItem("access_token");
    const [showConfirm, setShowConfirm] = useState(false);
    const [selectedSkill, setSelectedSkill] = useState(null);
    const [selectedAction, setSelectedAction] = useState("");

    useEffect(() => {
        fetchSkills();
    }, []);

    const fetchSkills = async () => {
        try {
            const response = await fetch(
                "http://127.0.0.1:8000/timebank/skills/",
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await response.json();

            if (response.ok) {
                const skillList = Array.isArray(data)
                    ? data
                    : data.results || [];

                setSkills(
                    skillList.filter(
                        (skill) => skill.status === "Pending"
                    )
                );
            }
        } catch (error) {
            console.error("Skills error:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSkillAction = async (id, action) => {
        try {
            const response = await fetch(
                `http://127.0.0.1:8000/timebank/skills/${id}/${action}/`,
                {
                    method: "PATCH",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await response.json();

            if (response.ok) {
                setMessage(`Skill ${action}d successfully!`);
                fetchSkills();
            } else {
                setMessage(data.error || "Unable to update skill.");
            }
        } catch (error) {
            console.error(error);
        }
    };

    if (loading) {
        return <h3>Loading pending skills...</h3>;
    }

    return (
        <div className="pending-container">

            <div className="pending-header">
                <h2>Pending Skills</h2>

                <button onClick={() => navigate("/dashboard")}>
                    Back to Dashboard
                </button>
            </div>
            {message && (
                <div className="complete-message">
                    {message}
                </div>
            )}

            {skills.length === 0 ? (
                <p className="no-pending">
                    No pending skills available.
                </p>
            ) : (
                <div className="pending-grid">
                    {skills.map((skill) => (
                        <div className="pending-card" key={skill.id}>
                            <h3>{skill.title}</h3>

                            <p>{skill.description}</p>

                            <p>
                                <strong>Category:</strong> {skill.category}
                            </p>

                            <p>
                                <strong>Owner ID:</strong> {skill.user}
                            </p>

                            <span className="pending-status">
                                {skill.status}
                            </span>

                            <div className="skill-action-buttons">
                                <button onClick={() => {
                                    setSelectedSkill(skill);
                                    setSelectedAction("approve");
                                    setShowConfirm(true);
                                }}>
                                    Approve
                                </button>

                                <button onClick={() => {
                                    setSelectedSkill(skill);
                                    setSelectedAction("reject");
                                    setShowConfirm(true);
                                }}>
                                    Reject
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            {showConfirm && (
                <div className="confirm-overlay">
                    <div className="confirm-popup">
                        <h3>
                            {selectedAction === "approve"
                                ? "Approve Skill?"
                                : "Reject Skill?"}
                        </h3>

                        <p>
                            Are you sure you want to {selectedAction}{" "}
                            <strong>{selectedSkill?.title}</strong>?
                        </p>

                        <div className="confirm-buttons">
                            <button
                                onClick={() => {
                                    handleSkillAction(
                                        selectedSkill.id,
                                        selectedAction
                                    );
                                    setShowConfirm(false);
                                }}
                            >
                                Yes, {selectedAction}
                            </button>

                            <button onClick={() => setShowConfirm(false)}>
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
