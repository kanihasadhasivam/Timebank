
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./TimeCredits.css";

export default function TimeCredits() {
    const [transactions, setTransactions] = useState([]);
    const [balance, setBalance] = useState(0);
    const [loading, setLoading] = useState(true);

    const navigate = useNavigate();
    const token = localStorage.getItem("access_token");

    useEffect(() => {
        fetchTransactions();
        fetchBalance();
    }, []);

    const fetchTransactions = async () => {
        try {
            const response = await fetch(
                "http://127.0.0.1:8000/timebank/transactions/",
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await response.json();

            if (response.ok) {
                setTransactions(Array.isArray(data) ? data : data.results || []);
            } else {
                console.error(data);
            }
        } catch (error) {
            console.error("Transaction error:", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchBalance = async () => {
        try {
            const response = await fetch(
                "http://127.0.0.1:8000/timebank/dashboard/",
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await response.json();

            if (response.ok) {
                setBalance(data.time_credit_balance ?? 0);
            }
        } catch (error) {
            console.error("Balance error:", error);
        }
    };

    const totalCredits = transactions
        .filter((item) => item.transaction_type === "Credit")
        .reduce((total, item) => total + Number(item.hours), 0);

    const totalDebits = transactions
        .filter((item) => item.transaction_type === "Debit")
        .reduce((total, item) => total + Number(item.hours), 0);

    if (loading) {
        return <h3 className="credits-loading">Loading...</h3>;
    }

    return (
        <div className="credits-container">

            <div className="credits-header">
                <h2>My Time Credits</h2>
                <button onClick={() => navigate("/dashboard")}>
                    Back to Dashboard
                </button>
            </div>

            <div className="credits-summary">

                <div className="credit-card balance-card">
                    <h3>Available Balance</h3>
                    <h1>{balance}</h1>
                    <p>Time Credits</p>
                </div>

                <div className="credit-card earned-card">
                    <h3>Total Earned</h3>
                    <h1>{totalCredits}</h1>
                    <p>Credits</p>
                </div>

                <div className="credit-card spent-card">
                    <h3>Total Spent</h3>
                    <h1>{totalDebits}</h1>
                    <p>Credits</p>
                </div>

            </div>

            <div className="transaction-section">

                <h3>Transaction History</h3>

                {transactions.length === 0 ? (
                    <p className="no-transactions">
                        No transactions found.
                    </p>
                ) : (
                    <div className="transaction-table-wrapper">
                        <table className="transaction-table">

                            <thead>
                                <tr>
                                    <th>S.No</th>
                                    <th>Type</th>
                                    <th>Hours</th>
                                    <th>Description</th>
                                    <th>Date</th>
                                </tr>
                            </thead>

                            <tbody>
                                {transactions.map((item, index) => (
                                    <tr key={item.id}>
                                        <td>{index + 1}</td>

                                        <td>
                                            <span className={
                                                item.transaction_type === "Credit"
                                                    ? "credit-type"
                                                    : "debit-type"
                                            }>
                                                {item.transaction_type}
                                            </span>
                                        </td>

                                        <td>{item.hours}</td>

                                        <td>{item.description}</td>

                                        <td>
                                            {new Date(item.created_at).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>

                        </table>
                    </div>
                )}

            </div>

        </div>
    );
}
