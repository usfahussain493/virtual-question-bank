import React, { useState } from "react";
import { API_BASE } from "../../config/api";
import CategorySelect from "./CategorySelect";

const Question = () => {
  const [questionType, setQuestionType] = useState("MCQ");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [categoryId, setCategoryId] = useState("");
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

  // Form submission handler
  const handleFormSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const formData = new FormData(event.target);
    const values = Object.fromEntries(formData.entries());
    const selectedType = values.type || questionType;

    const data = {
      questionText: values.question?.trim(),
      questionType: selectedType,
      correctAnswer:
        selectedType === "MCQ"
          ? correctOption
          : values.correctAnswer?.trim(),
      difficultyLevel: values.difficulty,
      subject: values.subject?.trim(),
      topic: values.topic?.trim(),
    };

    if (categoryId) {
      data.category = categoryId;
    }

    if (selectedType === "MCQ") {
      data.options = filledMcqOptions;
      if (!correctOption || data.options.length < 2) {
        setError("Add at least 2 options and select the correct one from the list.");
        return;
      }
    }

    try {
      const response = await fetch(`${API_BASE}/questions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json().catch(() => ({}));

      if (response.ok) {
        setSuccess("Question added successfully!");
        event.target.reset();
        setQuestionType("MCQ");
        setCategoryId("");
        setMcqOptions(["", "", "", ""]);
        setCorrectOption("");
      } else {
        setError(result.message || "Failed to add question.");
      }
    } catch (err) {
      setError("Error occurred while adding question.");
    }
  };

  return (
    <form onSubmit={handleFormSubmit} className="p-3 bg-light border rounded">
      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="mb-3">
        <label htmlFor="formType" className="form-label">
          Type
        </label>
        <select
          id="formType"
          name="type"
          className="form-select"
          defaultValue="MCQ"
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
              required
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
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="formCorrectAnswer" className="form-label">
              Correct Answer (pick from options above)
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
            <small className="text-muted">
              Do not type manually — choose the exact option text so the quiz
              marks answers correctly.
            </small>
          </div>
        </>
      )}

      {questionType === "Descriptive" && (
        <div className="mb-3">
          <label htmlFor="formCorrectAnswer" className="form-label">
            Correct Answer
          </label>
          <input
            type="text"
            id="formCorrectAnswer"
            name="correctAnswer"
            className="form-control"
            placeholder="e.g. Plants use chlorophyll for photosynthesis in sunlight"
            required
          />
          <small className="text-muted">
            Enter the full correct answer sentence. Keywords are taken from this
            sentence automatically — the student is marked correct when at
            least 2 keywords match (or 1 if the sentence has only one keyword).
            Use <strong>|</strong> to add another accepted sentence.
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
        Add Question
      </button>
    </form>
  );
};

export default Question;
