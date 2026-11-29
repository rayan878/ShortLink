import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

const API = "https://shortlink-backend-1bog.onrender.com";

function AdminDashboard() {
  const { token } = useAuth();

  const [users, setUsers] = useState([]);
  const [links, setLinks] = useState([]);

  const fetchData = async () => {
    try {
      const headers = {
        Authorization: `Bearer ${token}`
      };

      const usersResponse = await fetch(`${API}/api/admin/users`, {
        headers
      });

      const linksResponse = await fetch(`${API}/api/admin/links`, {
        headers
      });

      if (!usersResponse.ok || !linksResponse.ok) {
        throw new Error("Admin access denied or unable to load data");
      }

      const usersData = await usersResponse.json();
      const linksData = await linksResponse.json();

      setUsers(usersData);
      setLinks(linksData);
    } catch (error) {
      alert(error.message);
    }
  };

  const toggleBlock = async (id) => {
    try {
      const response = await fetch(
        `${API}/api/admin/links/${id}/block`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update link");
      }

      fetchData();
    } catch (error) {
      alert(error.message);
    }
  };

  useEffect(() => {
    if (token) fetchData();
  }, [token]);

  return (
    <div className="dashboard">
      <nav className="navbar">
        <h2>ShortLink Admin Panel</h2>
        <a href="/dashboard">User Dashboard</a>
      </nav>

      <div className="dashboard-content">
        <div className="stats">
          <div className="stat-card">
            <h3>Total Users</h3>
            <h1>{users.length}</h1>
          </div>

          <div className="stat-card">
            <h3>Total Links</h3>
            <h1>{links.length}</h1>
          </div>
        </div>

        <div className="links-card">
          <h2>All Shortened Links</h2>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Original URL</th>
                  <th>Short Code</th>
                  <th>Owner</th>
                  <th>Clicks</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {links.map((link) => (
                  <tr key={link._id}>
                    <td>{link.originalUrl}</td>
                    <td>{link.shortCode}</td>
                    <td>{link.user?.name || "Unknown"}</td>
                    <td>{link.totalClicks}</td>
                    <td>
                      {link.isBlocked ? "Blocked" : "Active"}
                    </td>
                    <td>
                      <button
                        onClick={() => toggleBlock(link._id)}
                      >
                        {link.isBlocked ? "Unblock" : "Block"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="links-card">
          <h2>Registered Users</h2>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr key={user._id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;