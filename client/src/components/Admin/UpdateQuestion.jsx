import React, { useState, useEffect } from "react";
import axios from "axios";
import { API_BASE } from "../../config/api";
import CategorySelect from "./CategorySelect";

const Question = () => {
  const [questionType, setQuestionType] = useState("MCQ");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [questions, setQuestions] = useState([]);
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [mcqOptions, setMcqOptions] = useState(["", "", "", ""]);
  const [correctOption, setCorrectOption] = useState("");

  const filledMcqOptions = mcqOptions.map((o) => o.trim()).filter(Boolean);

  const handleOptionChange = (index, value) => {
    const next = [...mcqOptions];
    next[index] = value;
    setMcqOptions(next);
    if (correctOption && !next.map((o) => o.trim()).includes(correctOption)) {
      setCorrectOption("");
    }
  };

  useEffect(() => {
    axios
      .get(`${API_BASE}/questions`)
      .then((response) => {
        setQuestions(response.data);
      })
      .catch((error) => {
        console.error("Error fetching questions:", error);
      });
  }, []);

  const handleFormSubmit = async (event) => {
    event.preventDefault();
    const formData = new FormData(event.target);
    const values = Object.fromEntries(formData.entries());

    const data = {
      questionText: values.question,
      questionType: values.type,
      correctAnswer:
        questionType === "MCQ" ? correctOption : values.correctAnswer,
      difficultyLevel: values.difficulty,
      subject: values.subject,
      topic: values.topic,
      ...(categoryId ? { category: categoryId } : {}),
    };

    if (questionType === "MCQ") {
      data.options = filledMcqOptions;
      if (!correctOption || data.options.length < 2) {
        setError("Select the correct answer from the options list.");
        return;
      }
    }

    const url = isUpdating
      ? `${API_BASE}/questions/${selectedQuestion._id}`
      : `${API_BASE}/questions`;
    const method = isUpdating ? "PATCH" : "POST";

    try {
      const response = await fetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        setSuccess(
          isUpdating
            ? "Question updated successfully!"
            : "Question added successfully!"
        );
        setIsUpdating(false); // Close the form after submission
        setSelectedQuestion(null); // Clear selected question
        event.target.reset();
        // Fetch updated list of questions
        const result = await axios.get(`${API_BASE}/questions`);
        setQuestions(result.data);
      } else {
        setError("Failed to add or update question.");
      }
    } catch (err) {
      setError("Error occurred while adding or updating question.");
    }
  };

  const handleUpdateClick = (question) => {
    setSelectedQuestion(question);
    setIsUpdating(true);
    setQuestionType(question.questionType);
    const cat = question.category;
    setCategoryId(cat?._id || cat || "");

    const opts = question.options || [];
    setMcqOptions([
      opts[0] || "",
      opts[1] || "",
      opts[2] || "",
      opts[3] || "",
    ]);

    const storedCorrect = question.correctAnswer || "";
    const match = opts.find(
      (o) => o.trim().toLowerCase() === storedCorrect.trim().toLowerCase()
    );
    setCorrectOption(match || storedCorrect);
  };

  const handleCancel = () => {
    setIsUpdating(false);
    setSelectedQuestion(null);
    setCategoryId("");
    setMcqOptions(["", "", "", ""]);
    setCorrectOption("");
  };

  return (
    <div>
      <h3>{isUpdating ? "Update Question" : "Add Question"}</h3>
      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Form for adding/updating questions */}
      {isUpdating && (
        <form
          onSubmit={handleFormSubmit}
          className="p-3 bg-light border rounded mb-4"
        >
          <div className="mb-3">
            <label htmlFor="formType" className="form-label">
              Type
            </label>
            <select
              id="formType"
              name="type"
              className="form-select"
              value={questionType}
              required
              onChange={(e) => setQuestionType(e.target.value)}
            >
              <option value="MCQ">MCQ</option>
              <option value="Descriptive">Descriptive</option>
            </select>
          </div>

          <div className="mb-3">
            <label htmlFor="formSubject" className="form-label">
              Subject
            </label>
            <input
              type="text"
              id="formSubject"
              name="subject"
              className="form-control"
              placeholder="Enter subject"
              defaultValue={selectedQuestion ? selectedQuestion.subject : ""}
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="formTopic" className="form-label">
              Topic
            </label>
            <input
              type="text"
              id="formTopic"
              name="topic"
              className="form-control"
              placeholder="Enter topic"
              defaultValue={selectedQuestion ? selectedQuestion.topic : ""}
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="formDifficulty" className="form-label">
              Difficulty
            </label>
            <select
              id="formDifficulty"
              name="difficulty"
              className="form-select"
              defaultValue={
                selectedQuestion ? selectedQuestion.difficultyLevel : "easy"
              }
              required
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>

          <div className="mb-3">
            <label htmlFor="formQuestion" className="form-label">
              Question
            </label>
            <textarea
              id="formQuestion"
              name="question"
              className="form-control"
              rows={4}
              placeholder="Enter question"
              defaultValue={
                selectedQuestion ? selectedQuestion.questionText : ""
              }
              required
            ></textarea>
          </div>

          {questionType === "MCQ" && (
            <>
              <div className="mb-3">
                <label htmlFor="formOption1" className="form-label">
                  Option 1
                </label>
                <input
                  type="text"
                  id="formOption1"
                  name="option1"
                  className="form-control"
                  placeholder="Enter option 1"
                  value={mcqOptions[0]}
                  onChange={(e) => handleOptionChange(0, e.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="formOption2" className="form-label">
                  Option 2
                </label>
                <input
                  type="text"
                  id="formOption2"
                  name="option2"
                  className="form-control"
                  placeholder="Enter option 2"
                  value={mcqOptions[1]}
                  onChange={(e) => handleOptionChange(1, e.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="formOption3" className="form-label">
                  Option 3
                </label>
                <input
                  type="text"
                  id="formOption3"
                  name="option3"
                  className="form-control"
                  placeholder="Enter option 3"
                  value={mcqOptions[2]}
                  onChange={(e) => handleOptionChange(2, e.target.value)}
                />
              </div>

              <div className="mb-3">
                <label htmlFor="formOption4" className="form-label">
                  Option 4
                </label>
                <input
                  type="text"
                  id="formOption4"
                  name="option4"
                  className="form-control"
                  placeholder="Enter option 4"
                  value={mcqOptions[3]}
                  onChange={(e) => handleOptionChange(3, e.target.value)}
                />
              </div>

              <div className="mb-3">
                <label htmlFor="formCorrectAnswer" className="form-label">
                  Correct Answer (pick from options)
                </label>
                <select
                  id="formCorrectAnswer"
                  className="form-select"
                  value={correctOption}
                  onChange={(e) => setCorrectOption(e.target.value)}
                  required
                >
                  <option value="">Select the correct option</option>
                  {filledMcqOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          {questionType === "Descriptive" && (
            <div className="mb-3">
              <label htmlFor="formCorrectAnswerDesc" className="form-label">
                Correct Answer
              </label>
              <input
                type="text"
                id="formCorrectAnswerDesc"
                name="correctAnswer"
                className="form-control"
                placeholder="e.g. Mitosis is the process of cell division in eukaryotes"
                defaultValue={
                  selectedQuestion ? selectedQuestion.correctAnswer : ""
                }
                required
              />
              <small className="text-muted">
                Enter the full correct answer sentence. Keywords are taken from
                this sentence automatically — the student is marked correct when
                at least 2 keywords match. Use <strong>|</strong> to add another
                accepted sentence.
              </small>
            </div>
          )}

          <div className="mb-3">
            <label htmlFor="formCategory" className="form-label">
              Category
            </label>
            <CategorySelect value={categoryId} onChange={setCategoryId} />
          </div>

          <button type="submit" className="btn btn-primary">
            {isUpdating ? "Update Question" : "Add Question"}
          </button>
          <button
            type="button"
            className="btn btn-secondary ms-2"
            onClick={handleCancel}
          >
            Cancel
          </button>
        </form>
      )}

      {/* Data Table of Questions */}
      {!isUpdating && (
        <div>
          <h3>Questions List</h3>
          <table className="table">
            <thead>
              <tr>
                <th>Question</th>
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
                  <td>{question.subject}</td>
                  <td>{question.topic}</td>
                  <td>{question.difficultyLevel}</td>
                  <td>
                    <button
                      className="btn btn-warning btn-sm"
                      onClick={() => handleUpdateClick(question)}
                    >
                      Update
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

export default Question;
