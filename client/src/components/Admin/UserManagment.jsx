import React, { useState, useEffect } from "react";
import axios from "axios";
import { API_BASE } from "../../config/api";

const UserManagment = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1); // Page number for pagination
  const [hasMore, setHasMore] = useState(true); // To check if there are more users to load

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

  // Handle role change
  const handleRoleChange = async (userId, newRole) => {
    try {
      await axios.patch(`${API_BASE}/users/role`, {
        userId,
        newRole,
      });
      alert("User role updated successfully");
      fetchUsers(page); // Refresh user list
    } catch (error) {
      alert("Failed to update user role.");
    }
  };

  // Handle user deletion
  const handleDeleteUser = async (userId) => {                  
    try {
      await axios.delete(`${API_BASE}/users/${userId}`);
      alert("User deleted successfully");
      fetchUsers(page); // Refresh user list
    } catch (error) {
      alert("Failed to delete user.");
    }
  };

  // Handle scroll to bottom and load more users
  const handleScroll = (e) => {
    const bottom =
      e.target.scrollHeight === e.target.scrollTop + e.target.clientHeight;
    if (bottom && !loading && hasMore) {
      setPage((prevPage) => prevPage + 1); // Load next page of users
    }
  };

  return (
    <div className="container mt-4">
      <h2>User Management</h2>
      {loading && page === 1 ? (
        <div>Loading...</div>
      ) : (
        <div
          className="table-responsive"
          onScroll={handleScroll} // Add scroll event handler
          style={{ maxHeight: "400px", overflowY: "auto" }} // Scrollable table container
        >
          <table className="table table-bordered table-striped">
            <thead>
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
                  <td>
                    <select
                      value={user.role}
                      onChange={(e) =>
                        handleRoleChange(user._id, e.target.value)
                      }
                      className="form-select"
                    >
                      <option value="student">Student</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td>
                    <button
                      className="btn btn-danger"
                      onClick={() => handleDeleteUser(user._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {loading && hasMore && <div>Loading more users...</div>}{" "}
          {/* Loading more indicator */}
          {!hasMore && <div>No more users to load.</div>}{" "}
          {/* No more users indicator */}
        </div>
      )}
    </div>
  );
};

export default UserManagment;
