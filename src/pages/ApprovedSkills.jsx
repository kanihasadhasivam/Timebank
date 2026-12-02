import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./ApprovedSkills.css";

export default function ApprovedSkills() {
    const [skills, setSkills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    const navigate = useNavigate();
    const token = localStorage.getItem("access_token");
    const clearApprovedSkills = () => {
        setSkills([]);
    };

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
                const allSkills = Array.isArray(data)
                    ? data
                    : data.results || [];

                setSkills(
                    allSkills.filter((skill) => skill.status === "Approved")
                );
            } else {
                setMessage("Unable to load approved skills.");
            }
        } catch (error) {
            setMessage("Something went wrong.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSkills();
    }, []);

    if (loading) {
        return <h3>Loading...</h3>;
    }

    return (
        <div className="approved-container">
            <div className="approved-header">
                <h2>Approved Skills</h2>
                <button onClick={() => navigate("/dashboard")}>
                    Back to Dashboard
                </button> 
                <button onClick={clearApprovedSkills}>
                    Clear Approved Skills
                </button>
            </div>

            {message && <p>{message}</p>}

            {skills.length === 0 ? (
                <p className="no-approved">
                    No approved skills available.
                </p>
            ) : (
                <div className="approved-grid">
                    {skills.map((skill) => (
                        <div className="approved-card" key={skill.id}>
                            <h3>{skill.title}</h3>
                            <p>{skill.description}</p>
                            <p><strong>Category:</strong> {skill.category}</p>
                            <p><strong>Status:</strong> {skill.status}</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}