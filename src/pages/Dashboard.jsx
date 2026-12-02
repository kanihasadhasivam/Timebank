
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";

export default function Dashboard() {
  const navigate = useNavigate();

  const username = localStorage.getItem("username") || "User";
  const role = (localStorage.getItem("role") || "member").toLowerCase();

  const [activeMenu, setActiveMenu] = useState("Dashboard");

  const [dashboardData, setDashboardData] = useState({});

  const [availableSkills, setAvailableSkills] = useState(0);

  // Fetch Dashboard Data
  useEffect(() => {
    const fetchDashboard = async () => {
      
      try {
        const response = await fetch(
          "http://127.0.0.1:8000/timebank/dashboard/",
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("access_token")}`,
            },
          }
        );

        const data = await response.json();
        console.log("Dashboard API Data:", data);

        if (response.ok) {
          setDashboardData(data);
        }
      } catch (error) {
        console.error("Dashboard error:", error);
      }
    };

    fetchDashboard();
  }, []);

  // Fetch Available Skills - Member
  useEffect(() => {
    if (role !== "member") return;

    const fetchAvailableSkills = async () => {
      try {
        const response = await fetch(
          "http://127.0.0.1:8000/timebank/browse-skills/",
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("access_token")}`,
            },
          }
        );

        const data = await response.json();

        if (response.ok && Array.isArray(data)) {
          setAvailableSkills(data.length);
        }
      } catch (error) {
        console.error("Available Skills error:", error);
      }
    };

    fetchAvailableSkills();
  }, [role]);

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("role");
    localStorage.removeItem("username");

    navigate("/login", { replace: true });
  };

  // Common Menu
  const menuItems = ["Dashboard"];

  // Member Menu
  const memberItems = [
    "My Skills",
    "Browse Skills",
    "Exchange Requests",
    "Class Sessions",
    "Time Credits",
    "Complete Service",
    "Profile",
  ];

  // Admin Menu
  const adminItems = [
    "User Management",
    "Categories",
    "Transactions",
  ];

  // Verifier Menu
  const verifierItems = [
    "Pending Skills",
    "Approved Skills",
  ];

  const displayItems = [
    ...menuItems,
    ...(role === "admin"
      ? adminItems
      : role === "verifier"
        ? verifierItems
        : memberItems),
  ];

  // Role-based Statistics
  const stats =
    role === "admin"
      ? [
        ["Total Users", dashboardData.total_users ?? 0, "Registered users"],
        ["Total Admins", dashboardData.total_admins ?? 0, "Platform administrators"],
        ["Total Members", dashboardData.total_members ?? 0, "Registered members"],
        ["Total Verifiers", dashboardData.total_verifiers ?? 0, "Skill verifiers"],
        ["Total Skills", dashboardData.total_skills ?? 0, "All listed skills"],
        ["Pending Skills", dashboardData.pending_skills ?? 0, "Awaiting approval"],
        ["Approved Skills", dashboardData.approved_skills ?? 0, "Verified skills"],
        ["Rejected Skills", dashboardData.rejected_skills ?? 0, "Rejected skills"],
        ["Exchange Requests", dashboardData.total_exchange_requests ?? 0, "All requests"],
        ["Pending Requests", dashboardData.pending_exchange_requests ?? 0, "Awaiting response"],
        ["Transactions", dashboardData.total_transactions ?? 0, "Credit transactions"],
      ]
      : role === "verifier"
        ? [
          ["Pending Skills", dashboardData.pending_skills ?? 0, "Awaiting verification"],
          ["Approved Skills", dashboardData.approved_skills ?? 0, "Verified skills"],
          ["Rejected Skills", dashboardData.rejected_skills ?? 0, "Rejected skills"],
          ["Total Skills", dashboardData.total_skills ?? 0, "All submitted skills"],
        ]
        : [
          ["Time Credits", dashboardData.time_credit_balance ?? 0, "Available balance"],
          ["My Skills", dashboardData.my_skills ?? 0, "Skills offered"],
          ["Available Skills", availableSkills, "Explore skills"],
          ["My Requests", dashboardData.my_requests ?? 0, "Requests sent or received"],
          ["Completed Services", dashboardData.completed_requests ?? 0, "Completed exchanges"],
        ];

  const displayRole =
    role.charAt(0).toUpperCase() + role.slice(1);

  return (
    <div className="dashboard-container">

      {/* Sidebar */}
      <aside className="dashboard-sidebar">
        <h2>Time Bank</h2>
        <p className="sidebar-tagline">
          Share Skills. Exchange Time.
        </p>

        <nav>
          {displayItems.map((item) => (
            <button
              key={item}
              className={activeMenu === item ? "active-menu" : ""}
              onClick={() => {
                setActiveMenu(item);

                if (item !== "Dashboard") {
                  navigate(
                    "/" + item.toLowerCase().replaceAll(" ", "-")
                  );
                }
              }}
            >
              {item}
            </button>
          ))}
        </nav>

        <button
          className="logout-button"
          onClick={handleLogout}
        >
          Logout
        </button>
      </aside>

      {/* Main Dashboard */}
      <main className="dashboard-main">

        {/* Header */}
        <header className="dashboard-header">
          <div>
            <h1>Dashboard</h1>
            <p>Welcome back, {username}!</p>
          </div>

          <div className="user-info">
            <div className="user-avatar">
              {username.charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>{dashboardData.username || username}</strong>
              <p>{dashboardData.role || displayRole}</p>
              <small className="user-id">
                ID: {dashboardData.user_id || "Loading..."}
              </small>
            </div>
          </div>
        </header>

        

        {/* Welcome Section */}
        <section className="dashboard-welcome">
          <div>
            <h2>
              {role === "admin"
                ? "Welcome to Admin Dashboard!"
                : role === "verifier"
                  ? "Welcome to Verifier Dashboard!"
                  : "Welcome to Time Bank!"}
            </h2>

            <p>
              {role === "admin"
                ? "Monitor users, skills, requests and platform activities."
                : role === "verifier"
                  ? "Review submitted skills and manage skill verification."
                  : "Exchange your skills, share your knowledge, and earn time credits through your community."}
            </p>
          </div>
        </section>

        {/* Statistics */}
        <section className="dashboard-stats">
          {stats.map(([title, value, description]) => (
            <div className="stat-card" key={title}>
              <h3>{title}</h3>
              <h2>{value}</h2>
              <p>{description}</p>
            </div>
          ))}
        </section>

        {/* Bottom Section */}
        <section className="dashboard-bottom">
          <h2>
            {role === "admin"
              ? "Platform Overview"
              : role === "verifier"
                ? "Skill Verification"
                : "Get Started"}
          </h2>

          <p>
            {role === "admin"
              ? "Manage your Time Bank platform and monitor overall activities."
              : role === "verifier"
                ? "Help maintain skill quality by reviewing submitted skills."
                : "Explore the platform and start your skill exchange journey."}
          </p>
        </section>

      </main>
    </div>
  );
}
