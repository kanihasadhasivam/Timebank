import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./MySkills.css";

function MySkills() {
    const [skills, setSkills] = useState([]);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState("Education");
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const navigate = useNavigate();

    const token = localStorage.getItem("access_token");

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
                setSkills(data);
            } else {
                setMessage("Failed to load skills.");
            }
        } catch (error) {
            setMessage("Server connection failed.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSkills();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");

        if (!title.trim() || !description.trim()) {
            setMessage("Please fill all fields.");
            return;
        }

        try {
            const response = await fetch(
                "http://127.0.0.1:8000/timebank/skills/",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        title,
                        description,
                        category,
                    }),
                }
            );

            const data = await response.json();

            if (response.ok) {
                setMessage("Skill added successfully!");

                setTitle("");
                setDescription("");
                setCategory("Education");

                fetchSkills();
            } else {
                setMessage(data.detail || "Failed to add skill.");
            }
        } catch (error) {
            setMessage("Server connection failed.");
        }
    };

    return (
        <div className="my-skills-page">
            <div className="my-skills-container">

                <div className="my-skills-header">
                    <button
                        onClick={() => navigate("/dashboard")}
                        className="back-dashboard-btn"
                    >
                        ← Back to Dashboard
                    </button>
                    <h1>Add New Skill</h1>
                    <p>Add and manage the skills you can offer to other members.</p>
                </div>

                {/* Add Skill Form */}

                <form className="skill-form" onSubmit={handleSubmit}>

                    <div className="form-group">
                        <label>Skill Title</label>

                        <input
                            type="text"
                            placeholder="Enter skill title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                    </div>

                    <div className="form-group">
                        <label>Description</label>

                        <textarea
                            placeholder="Describe your skill"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />
                    </div>

                    <div className="form-group">
                        <label>Category</label>

                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                        >
                            <option value="Education">Education</option>
                            <option value="Technology">Technology</option>
                            <option value="Design">Design</option>
                            <option value="Cooking">Cooking</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>

                    <button type="submit" className="add-skill-btn">
                        Add Skill
                    </button>

                    {message && <p className="form-message">{message}</p>}
                </form>

                {/* My Skills */}

                <div className="skills-section">
                    <h2>My Skills</h2>

                    {loading ? (
                        <div className="no-skills">
                            <p>Loading skills...</p>
                        </div>
                    ) : skills.length === 0 ? (
                        <div className="no-skills">
                            <p>You haven't added any skills yet.</p>
                        </div>
                    ) : (
                        <div className="skills-grid">
                            {skills.map((skill) => (
                                <div className="skill-card" key={skill.id}>

                                    <h3>{skill.title}</h3>

                                    <p>{skill.description}</p>

                                    <span className="skill-category">
                                        {skill.category}
                                    </span>

                                    <span className={`skill-status ${skill.status}`}>
                                        {skill.status}
                                    </span>

                                </div>
                            ))}
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
}

export default MySkills;