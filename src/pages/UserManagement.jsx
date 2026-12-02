import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./UserManagement.css";

export default function UserManagement() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [showConfirm, setShowConfirm] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [selectedRole, setSelectedRole] = useState("");
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    const navigate = useNavigate();
    const token = localStorage.getItem("access_token");

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const response = await fetch(
                "http://127.0.0.1:8000/timebank/users/",
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await response.json();

            if (response.ok) {
                setUsers(Array.isArray(data) ? data : data.results || []);
            } else {
                setMessage(data.detail || "Unable to load users.");
            }
        } catch (error) {
            setMessage("Something went wrong.");
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <h3>Loading users...</h3>;

    const updateUserRole = async (id, role) => {
        try {
            const response = await fetch(
                `http://127.0.0.1:8000/timebank/users/${id}/`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({ role }),
                }
            );

            const data = await response.json();

            if (response.ok) {
                setMessage("User role updated successfully!");
                fetchUsers();
            } else {
                setMessage(data.detail || "Unable to update user role.");
            }
        } catch (error) {
            setMessage("Something went wrong.");
        }
    };

    const deleteUser = async (id) => {
        try {
            const response = await fetch(
                `http://127.0.0.1:8000/timebank/users/${id}/`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.ok) {
                setMessage("User deleted successfully!");
                setShowDeleteConfirm(false);
                setSelectedUser(null);
                fetchUsers();
            } else {
                setMessage("Unable to delete user.");
            }
        } catch (error) {
            setMessage("Something went wrong.");
        }
    };
    return (
        <div className="user-management-container">

            <div className="user-management-header">
                <h2>User Management</h2>

                <button onClick={() => navigate("/dashboard")}>
                    Back to Dashboard
                </button>
            </div>

            {message && <p>{message}</p>}

            <div className="users-grid">
                {users.length === 0 ? (
                    <p>No users available.</p>
                ) : (
                    users.map((user) => (
                        <div className="user-card" key={user.id}>
                            <h3>{user.username}</h3>
                            <p><strong>User ID:</strong> {user.id}</p>
                            <p><strong>Email:</strong> {user.email}</p>
                            <p><strong>Role:</strong> {user.role}</p>
                            <select
                                value={user.role}
                                onChange={(e) => {
                                    setSelectedUser(user);
                                    setSelectedRole(e.target.value);
                                    setShowConfirm(true);
                                }}
                            >
                                <option value="Member">Member</option>
                                <option value="Verifier">Verifier</option>
                            </select>
                            <button
                                className="delete-user-btn"
                                onClick={() => {
                                    setSelectedUser(user);
                                    setShowDeleteConfirm(true);
                                }}
                            >
                                Delete User
                            </button>
                        </div>
                    ))
                )}
            </div>
            {showConfirm && (
                <div className="confirm-overlay">
                    <div className="confirm-popup">
                        <h3>Change User Role?</h3>

                        <p>
                            Are you sure you want to change{" "}
                            <strong>{selectedUser?.username}</strong>'s role to{" "}
                            <strong>{selectedRole}</strong>?
                        </p>

                        <div className="confirm-buttons">
                            <button
                                onClick={() => {
                                    updateUserRole(selectedUser.id, selectedRole);
                                    setShowConfirm(false);
                                }}
                            >
                                Yes, Change
                            </button>

                            <button
                                onClick={() => {
                                    setShowConfirm(false);
                                    setSelectedUser(null);
                                    setSelectedRole("");
                                }}
                            >
                                Cancel
                            </button>


                        </div>
                    </div>
                </div>
            )}
            {showDeleteConfirm && (
                <div className="confirm-overlay">
                    <div className="confirm-popup">
                        <h3>Delete User?</h3>

                        <p>
                            Are you sure you want to delete{" "}
                            <strong>{selectedUser?.username}</strong>?
                        </p>

                        <div className="confirm-buttons">
                            <button
                                onClick={() => deleteUser(selectedUser.id)}
                            >
                                Yes, Delete
                            </button>

                            <button
                                onClick={() => {
                                    setShowDeleteConfirm(false);
                                    setSelectedUser(null);
                                }}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}