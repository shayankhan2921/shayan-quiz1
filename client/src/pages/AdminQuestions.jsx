import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AdminCRUD.css';

const AdminQuestions = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [formData, setFormData] = useState({
    questionText: '',
    timeLimit: 60,
    options: [
      { optionText: '', isCorrect: false },
      { optionText: '', isCorrect: false }
    ]
  });
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, [quizId]);

  const fetchData = async () => {
    try {
      const [questionsRes, quizzesRes] = await Promise.all([
        axios.get(`/api/admin/quizzes/${quizId}/questions`),
        axios.get('/api/admin/quizzes')
      ]);
      setQuestions(questionsRes.data);
      const foundQuiz = quizzesRes.data.find(q => q.id.toString() === quizId);
      setQuiz(foundQuiz);
      setLoading(false);
    } catch (err) {
      setError('Failed to load questions');
      setLoading(false);
    }
  };

  const handleOpenModal = (question = null) => {
    if (question) {
      setEditingQuestion(question);
      setFormData({
        questionText: question.question_text,
        timeLimit: question.time_limit || 60,
        options: question.options && question.options.length > 0
          ? question.options.map(opt => ({
              optionText: opt.option_text,
              isCorrect: opt.is_correct === 1
            }))
          : [
              { optionText: '', isCorrect: false },
              { optionText: '', isCorrect: false }
            ]
      });
    } else {
      setEditingQuestion(null);
      setFormData({
        questionText: '',
        timeLimit: 60,
        options: [
          { optionText: '', isCorrect: false },
          { optionText: '', isCorrect: false }
        ]
      });
    }
    setShowModal(true);
    setError('');
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingQuestion(null);
    setFormData({
      questionText: '',
      timeLimit: 60,
      options: [
        { optionText: '', isCorrect: false },
        { optionText: '', isCorrect: false }
      ]
    });
  };

  const handleAddOption = () => {
    setFormData({
      ...formData,
      options: [...formData.options, { optionText: '', isCorrect: false }]
    });
  };

  const handleRemoveOption = (index) => {
    if (formData.options.length > 2) {
      setFormData({
        ...formData,
        options: formData.options.filter((_, i) => i !== index)
      });
    }
  };

  const handleOptionChange = (index, field, value) => {
    const newOptions = [...formData.options];
    newOptions[index] = { ...newOptions[index], [field]: value };
    setFormData({ ...formData, options: newOptions });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.options.length < 2) {
      setError('At least 2 options are required');
      return;
    }

    if (!formData.options.some(opt => opt.isCorrect)) {
      setError('At least one option must be marked as correct');
      return;
    }

    if (formData.options.some(opt => !opt.optionText.trim())) {
      setError('All options must have text');
      return;
    }

    try {
      if (editingQuestion) {
        await axios.put(`/api/admin/questions/${editingQuestion.id}`, formData);
      } else {
        await axios.post(`/api/admin/quizzes/${quizId}/questions`, formData);
      }
      handleCloseModal();
      fetchData();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save question');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this question?')) {
      return;
    }

    try {
      await axios.delete(`/api/admin/questions/${id}`);
      fetchData();
    } catch (err) {
      setError('Failed to delete question');
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="admin-crud">
      <div className="page-header">
        <div>
          <button className="btn btn-outline" onClick={() => navigate('/admin/quizzes')}>
            ← Back to Quizzes
          </button>
          <h1 style={{ marginTop: '16px' }}>
            {quiz ? `Questions: ${quiz.title}` : 'Manage Questions'}
          </h1>
        </div>
        <button className="btn btn-primary" onClick={() => handleOpenModal()}>
          + Add Question
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {questions.length === 0 ? (
        <div className="empty-state">
          <p>No questions yet. Add your first question!</p>
        </div>
      ) : (
        <div className="questions-list">
          {questions.map((question, index) => (
            <div key={question.id} className="question-item-card">
              <div className="question-header">
                <h3>Question {index + 1}</h3>
                <div className="question-meta">
                  <span>Time Limit: {question.time_limit}s</span>
                  <span>{question.options?.length || 0} Options</span>
                </div>
              </div>
              <p className="question-text">{question.question_text}</p>
              <div className="options-preview">
                {question.options && question.options.map((option, optIndex) => (
                  <div
                    key={option.id}
                    className={`option-preview ${option.is_correct === 1 ? 'correct' : ''}`}
                  >
                    <span className="option-label">
                      {String.fromCharCode(65 + optIndex)}
                    </span>
                    <span>{option.option_text}</span>
                    {option.is_correct === 1 && (
                      <span className="correct-badge">✓ Correct</span>
                    )}
                  </div>
                ))}
              </div>
              <div className="item-actions">
                <button
                  className="btn btn-outline"
                  onClick={() => handleOpenModal(question)}
                >
                  Edit
                </button>
                <button
                  className="btn btn-danger"
                  onClick={() => handleDelete(question.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingQuestion ? 'Edit Question' : 'Add New Question'}</h2>
              <button className="modal-close" onClick={handleCloseModal}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <label>Question Text *</label>
                <textarea
                  value={formData.questionText}
                  onChange={(e) => setFormData({ ...formData, questionText: e.target.value })}
                  required
                  placeholder="Enter the question"
                  rows={3}
                />
              </div>
              <div className="input-group">
                <label>Time Limit (seconds)</label>
                <input
                  type="number"
                  value={formData.timeLimit}
                  onChange={(e) => setFormData({ ...formData, timeLimit: parseInt(e.target.value) || 60 })}
                  min="10"
                  max="300"
                />
              </div>
              <div className="input-group">
                <label>Options *</label>
                {formData.options.map((option, index) => (
                  <div key={index} className="option-input-group">
                    <input
                      type="text"
                      value={option.optionText}
                      onChange={(e) => handleOptionChange(index, 'optionText', e.target.value)}
                      placeholder={`Option ${String.fromCharCode(65 + index)}`}
                      required
                    />
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={option.isCorrect}
                        onChange={(e) => handleOptionChange(index, 'isCorrect', e.target.checked)}
                      />
                      Correct
                    </label>
                    {formData.options.length > 2 && (
                      <button
                        type="button"
                        className="btn btn-danger"
                        onClick={() => handleRemoveOption(index)}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={handleAddOption}
                  style={{ marginTop: '8px' }}
                >
                  + Add Option
                </button>
              </div>
              {error && <div className="alert alert-error">{error}</div>}
              <div className="modal-actions">
                <button type="button" className="btn btn-outline" onClick={handleCloseModal}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingQuestion ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminQuestions;

