import React, { useCallback, useEffect, useState } from "react";
import { API_BASE } from "../../config/api";

const API = `${API_BASE}/categories`;

const CategorySelect = ({ value, onChange, required = true }) => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [newName, setNewName] = useState("");
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState("");

  const loadCategories = useCallback(async () => {
    setFetchError("");
    try {
      const response = await fetch(API);
      if (!response.ok) {
        setFetchError("Could not load categories.");
        return;
      }
      const data = await response.json();
      setCategories(Array.isArray(data) ? data : []);
    } catch {
      setFetchError("Could not connect to server for categories.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleAddCategory = async (e) => {
    e.preventDefault();
    const name = newName.trim();
    if (!name) {
      setAddError("Enter a category name.");
      return;
    }

    setAdding(true);
    setAddError("");
    try {
      const response = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        setAddError(result.message || "Failed to add category.");
        return;
      }

      setNewName("");
      await loadCategories();
      if (result._id && onChange) {
        onChange(result._id);
      }
    } catch {
      setAddError("Failed to add category.");
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return <div className="text-muted small">Loading categories...</div>;
  }

  return (
    <div>
      {fetchError && (
        <div className="alert alert-danger py-2 small">{fetchError}</div>
      )}

      {categories.length === 0 && !fetchError && (
        <div className="alert alert-warning py-2 small mb-2">
          No categories in database yet. Add your first category below, then
          select it from the list.
        </div>
      )}

      <select
        id="formCategory"
        name="category"
        className="form-select"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required && categories.length > 0}
      >
        <option value="">Select a category</option>
        {categories.map((category) => (
          <option key={category._id} value={category._id}>
            {category.name}
          </option>
        ))}
      </select>

      <div className="mt-3 p-3 border rounded bg-white">
        <label className="form-label small fw-semibold mb-1">
          Add new category
        </label>
        <div className="input-group input-group-sm">
          <input
            type="text"
            className="form-control"
            placeholder="e.g. Mathematics, Physics"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <button
            type="button"
            className="btn btn-outline-primary"
            onClick={handleAddCategory}
            disabled={adding}
          >
            {adding ? "Adding..." : "Add"}
          </button>
        </div>
        {addError && (
          <p className="text-danger small mb-0 mt-1">{addError}</p>
        )}
      </div>
    </div>
  );
};

export default CategorySelect;
