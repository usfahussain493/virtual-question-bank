import React, { useState, useEffect } from "react";
import axios from "axios";
import { API_BASE } from "../../config/api";
import { useNavigate } from "react-router-dom";

const AdminStatics = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1); // Page number for pagination
  const [hasMore, setHasMore] = useState(true); // To check if there are more users to load
  const navigate = useNavigate();

  // Fetch users from the API
  const fetchUsers = async (pageNum) => {
    setLoading(true);
    try {
      const response = await axios.get(
        `${API_BASE}/users?page=${pageNum}&limit=10`
      );
      const newUsers = response.data;

      // If no more users, set hasMore to false
      if (newUsers.length === 0) {
        setHasMore(false);
      } else {
        setUsers((prevUsers) => [...prevUsers, ...newUsers]); // Append new users to the list
      }
    } catch (error) {
      console.error("Failed to fetch users", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(page); // Fetch users when the component mounts or page changes
  }, [page]);

  // Handle navigation to user stats
  const handleViewStats = (userId) => {
    localStorage.setItem("userDetail", userId); // Store user ID in localStorage
    navigate(`/adminanalytics/${userId}`); // Navigate to the analytics page
  };

  const handleScroll = (e) => {
    const bottom =
      e.target.scrollHeight === e.target.scrollTop + e.target.clientHeight;
    if (bottom && !loading && hasMore) {
      setPage((prevPage) => prevPage + 1); // Load next page of users
    }
  };

  return (
    <div className="container mt-4">
      <h2>Admin User Management</h2>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <div
          className="table-responsive"
          onScroll={handleScroll} // Add scroll event handler
          style={{ maxHeight: "400px", overflowY: "auto" }}
        >
          <table className="table table-bordered table-striped">
            <thead className="table-dark">
              <tr>
                <th>Username</th>
                <th>Email</th>
                <th>Role</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id}>
                  <td>{user.username}</td>
                  <td>{user.email}</td>
                  <td>{user.role}</td>
                  <td>
                    <button
                      className="btn btn-primary"
                      onClick={() => handleViewStats(user._id)}
                    >
                      View Stats
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminStatics;
