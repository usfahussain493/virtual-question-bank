import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE } from "../../config/api";
import { useNavigate } from "react-router-dom";

const DeleteQuestions = () => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const router = useNavigate();

  // Fetch questions from the API
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const response = await axios.get(`${API_BASE}/questions`);
        setQuestions(response.data);
      } catch (error) {
        setError("Failed to load questions.");
        console.error("Error fetching questions:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, []);

  // Handle delete question
  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_BASE}/questions/${id}`);
      setQuestions((prev) => prev.filter((question) => question._id !== id));
      alert("Question deleted successfully!");
    } catch (error) {
      setError("Failed to delete the question.");
      console.error("Error deleting question:", error);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="text-center mt-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p>Loading questions...</p>
      </div>
    );
  }

  return (
    <div className="container mt-5">
      <h2 className="mb-4">Manage Questions</h2>

      {/* Error Alert */}
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {/* Questions Table */}
      {questions.length > 0 ? (
        <div className="table-responsive">
          <table className="table table-striped table-bordered">
            <thead className="table-dark">
              <tr>
                <th>Question Text</th>
                <th>Type</th>
                <th>Subject</th>
                <th>Topic</th>
                <th>Difficulty</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {questions.map((question) => (
                <tr key={question._id}>
                  <td>{question.questionText}</td>
                  <td>{question.questionType}</td>
                  <td>{question.subject}</td>
                  <td>{question.topic}</td>
                  <td>{question.difficultyLevel}</td>
                  <td>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(question._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="alert alert-info" role="alert">
          No questions available.
        </div>
      )}
    </div>
  );
};

export default DeleteQuestions;
