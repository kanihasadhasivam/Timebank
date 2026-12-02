
import React, { useEffect, useState } from "react";
import "./Categories.css";

function Categories() {
    const [categories, setCategories] = useState([]);
    const [categoryName, setCategoryName] = useState("");
    const [editId, setEditId] = useState(null);
    const [message, setMessage] = useState("");

    const token = localStorage.getItem("access_token");
    const API = "http://127.0.0.1:8000/timebank/categories/";

    const fetchCategories = async () => {
        try {
            const response = await fetch(API, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (response.ok) {
                setCategories(data);
            } else {
                setMessage("Unable to load categories.");
            }
        } catch (error) {
            setMessage("Server connection failed.");
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        const url = editId ? `${API}${editId}/` : API;
        const method = editId ? "PUT" : "POST";

        try {
            const response = await fetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    name: categoryName
                })
            });

            const data = await response.json();

            if (response.ok) {
                setMessage(
                    editId
                        ? "Category updated successfully!"
                        : "Category added successfully!"
                );

                setCategoryName("");
                setEditId(null);
                fetchCategories();
            } else {
                setMessage(
                    data.name?.[0] || "Category operation failed."
                );
            }
        } catch (error) {
            setMessage("Server connection failed.");
        }
    };

    const handleEdit = (category) => {
        setCategoryName(category.name);
        setEditId(category.id);
        setMessage("");
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this category?")) {
            return;
        }

        try {
            const response = await fetch(`${API}${id}/`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (response.ok) {
                setMessage("Category deleted successfully!");
                fetchCategories();
            } else {
                setMessage("Unable to delete category.");
            }
        } catch (error) {
            setMessage("Server connection failed.");
        }
    };

    return (
        <div className="categories-container">

            <h2>Manage Categories</h2>
            <p>Add, edit and manage skill categories.</p>

            <button
                className="back-dashboard-btn"
                onClick={() => window.location.href = "/dashboard"}
            >
                Back to Dashboard
            </button>

            {message && (
                <div className="category-message">
                    {message}
                </div>
            )}

            <form className="category-form" onSubmit={handleSubmit}>
                <label>Category Name</label>

                <input
                    type="text"
                    placeholder="Enter category name"
                    value={categoryName}
                    onChange={(e) => setCategoryName(e.target.value)}
                    required
                />

                <div className="category-form-buttons">
                    <button type="submit">
                        {editId ? "Update Category" : "Add Category"}
                    </button>

                    {editId && (
                        <button
                            type="button"
                            onClick={() => {
                                setEditId(null);
                                setCategoryName("");
                            }}
                        >
                            Cancel
                        </button>
                    )}
                </div>
            </form>

            <div className="category-list">
                <h3>Available Categories</h3>

                {categories.length === 0 ? (
                    <p>No categories available.</p>
                ) : (
                    categories.map((category) => (
                        <div className="category-item" key={category.id}>
                            <span>{category.name}</span>

                            <div>
                                <button
                                    onClick={() => handleEdit(category)}
                                >
                                    Edit
                                </button>

                                <button
                                    onClick={() => handleDelete(category.id)}
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

        </div>
    );
}

export default Categories;
