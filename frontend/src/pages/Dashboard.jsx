import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const API = "https://shortlink-backend-1bog.onrender.com";

function Dashboard() {

    const { user, token, logout } = useAuth();

    const navigate = useNavigate();

    const [links, setLinks] = useState([]);

    const [originalUrl, setOriginalUrl] = useState("");
    const [customAlias, setCustomAlias] = useState("");
    const [expiryDate, setExpiryDate] = useState("");

    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    // Fetch user links
    const fetchLinks = async () => {

        try {

            const response = await fetch(
                `${API}/api/links/my-links`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (response.status === 401) {
                logout();
                navigate("/login");
                return;
            }

            if (!response.ok) {
                throw new Error(data.message);
            }

            setLinks(data);

        } catch (error) {

            setMessage(error.message);

        }

    };

    useEffect(() => {

        if (token) {
            fetchLinks();
        }

    }, [token]);

    // Create short URL
    const handleSubmit = async (e) => {

        e.preventDefault();

        setLoading(true);
        setMessage("");

        try {

            const response = await fetch(
                `${API}/api/links/shorten`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },

                    body: JSON.stringify({
                        originalUrl,
                        customAlias: customAlias || undefined,
                        expiryDate: expiryDate || undefined
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setMessage("Short URL created successfully!");

            setOriginalUrl("");
            setCustomAlias("");
            setExpiryDate("");

            fetchLinks();

        } catch (error) {

            setMessage(error.message);

        } finally {

            setLoading(false);

        }

    };

    // Copy short URL
    const copyLink = async (shortCode) => {

        const shortUrl = `${API}/${shortCode}`;

        try {
            await navigator.clipboard.writeText(shortUrl);
            setMessage("Link copied successfully!");
        } catch (error) {
            setMessage("Unable to copy link");
        }

    };

    // Delete link
    const deleteLink = async (id) => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this link?"
        );

        if (!confirmDelete) return;

        try {

            const response = await fetch(
                `${API}/api/links/${id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setMessage("Link deleted successfully!");

            fetchLinks();

        } catch (error) {

            setMessage(error.message);

        }

    };

    // Logout
    const handleLogout = async () => {

        try {

            await fetch(`${API}/api/auth/logout`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

        } catch (error) {

            console.log("Logout request failed");

        }

        logout();
        navigate("/login");

    };

    const totalClicks = links.reduce(
        (total, link) => total + link.totalClicks,
        0
    );

    return (

        <div className="dashboard">

            <nav className="navbar">
                <a href="/analytics">View Analytics</a>
                {user?.role === "admin" && (
                    <a href="/admin">Admin Panel</a>
                )}

                <a href="/analytics">Analytics</a>

                <h2>ShortLink</h2>

                <div>
                    <span>Hi, {user?.name}</span>

                    <button onClick={handleLogout}>
                        Logout
                    </button>
                </div>

            </nav>

            <main className="dashboard-content">

                <h1>Dashboard</h1>

                <p>Manage all your shortened URLs in one place.</p>

                <div className="stats">

                    <div className="stat-card">
                        <h3>{links.length}</h3>
                        <p>Total Links</p>
                    </div>

                    <div className="stat-card">
                        <h3>{totalClicks}</h3>
                        <p>Total Clicks</p>
                    </div>

                </div>

                <div className="create-card">

                    <h2>Create Short URL</h2>

                    <form onSubmit={handleSubmit}>

                        <input
                            type="url"
                            placeholder="Enter your long URL"
                            value={originalUrl}
                            onChange={(e) => setOriginalUrl(e.target.value)}
                            required
                        />

                        <input
                            type="text"
                            placeholder="Custom alias (optional)"
                            value={customAlias}
                            onChange={(e) => setCustomAlias(e.target.value)}
                        />

                        <label>Expiry Date (optional)</label>

                        <input
                            type="datetime-local"
                            value={expiryDate}
                            min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)}
                            onChange={(e) => setExpiryDate(e.target.value)}
                        />

                        <button type="submit" disabled={loading}>
                            {loading ? "Creating..." : "Shorten URL"}
                        </button>

                    </form>

                </div>

                {message && (
                    <p className="message">{message}</p>
                )}

                <div className="links-card">

                    <h2>My Links</h2>

                    {links.length === 0 ? (

                        <p>No links created yet.</p>

                    ) : (

                        <div className="table-container">

                            <table>

                                <thead>
                                    <tr>
                                        <th>Original URL</th>
                                        <th>Short URL</th>
                                        <th>Clicks</th>
                                        <th>Expiry Date</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {links.map((link) => (

                                        <tr key={link._id}>

                                            <td className="original-url">
                                                {link.originalUrl}
                                            </td>

                                            <td>
                                                <a
                                                    href={`${API}/${link.shortCode}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                >
                                                    {link.shortCode}
                                                </a>
                                            </td>

                                            <td>{link.totalClicks}</td>

                                            <td>
                                                {link.expiryDate
                                                    ? new Date(link.expiryDate).toLocaleDateString()
                                                    : "Never"}
                                            </td>

                                            <td>

                                                <button
                                                    onClick={() => copyLink(link.shortCode)}
                                                >
                                                    Copy
                                                </button>

                                                <button
                                                    className="delete-btn"
                                                    onClick={() => deleteLink(link._id)}
                                                >
                                                    Delete
                                                </button>

                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>

            </main>

        </div>

    );

}

export default Dashboard;