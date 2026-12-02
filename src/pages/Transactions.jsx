
import React, { useEffect, useState } from "react";
import "./Transactions.css";

function Transactions() {
    const [transactions, setTransactions] = useState([]);
    const [message, setMessage] = useState("");

    const token = localStorage.getItem("access_token");
    const API = "http://127.0.0.1:8000/timebank/transactions/";

    const fetchTransactions = async () => {
        try {
            const response = await fetch(API, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (response.ok) {
                setTransactions(data);
            } else {
                setMessage("Unable to load transactions.");
            }
        } catch (error) {
            setMessage("Server connection failed.");
        }
    };

    useEffect(() => {
        fetchTransactions();
    }, []);

    return (
        <div className="transactions-container">
            <h2>All Transactions</h2>
            <p>View all members' time credit transactions.</p>

            <button
                className="back-dashboard-btn"
                onClick={() => window.location.href = "/dashboard"}
            >
                Back to Dashboard
            </button>

            {message && <p>{message}</p>}

            <div className="transactions-table-container">
                <table className="transactions-table">
                    <thead>
                        <tr>
                            <th>User</th>
                            <th>Transaction Type</th>
                            <th>Hours</th>
                            <th>Description</th>
                            <th>Date</th>
                        </tr>
                    </thead>

                    <tbody>
                        {transactions.length === 0 ? (
                            <tr>
                                <td colSpan="5">No transactions available.</td>
                            </tr>
                        ) : (
                            transactions.map((item) => (
                                <tr key={item.id}>
                                    <td>{item.user}</td>
                                    <td>{item.transaction_type}</td>
                                    <td>{item.hours}</td>
                                    <td>{item.description}</td>
                                    <td>
                                        {new Date(item.created_at).toLocaleDateString()}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default Transactions;
