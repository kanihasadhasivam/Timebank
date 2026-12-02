import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Profile.css";

function Profile() {
    const navigate = useNavigate();
    const [profile, setProfile] = useState({});
    const [loading, setLoading] = useState(true);
    

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await fetch(
                    "http://127.0.0.1:8000/timebank/profile/",
                    {
                        headers: {
                            Authorization: `Bearer ${localStorage.getItem("access_token")}`,
                        },
                    }
                );

                const data = await response.json();

                if (response.ok) {
                    setProfile(data);
                }
            } catch (error) {
                console.error("Profile error:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    if (loading) {
        return <h3>Loading profile...</h3>;
    }

    return (
        <div className="profile-container">
             <button
                    className="back-btn"
                    onClick={() => navigate("/dashboard")}
                >
                    Back to Dashboard
                </button>
            <h2>My Profile</h2>

            <div className="profile-card">
                <h3>{profile.username}</h3>
                <p>User ID: {profile.id}</p>
                <p>Email: {profile.email}</p>
                <p>Role: {profile.role}</p>
                <p>Time Credits: {profile.time_credit_balance}</p>
            </div>
        </div>
    );
}

export default Profile;