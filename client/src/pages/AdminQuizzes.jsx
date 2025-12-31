import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './AdminCRUD.css';

const AdminQuizzes = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState(null);
  const [formData, setFormData] = useState({
    courseId: '',
    title: '',
    description: '',
    difficulty: 'medium'
  });
  const [error, setError] = useState('');
  const [filterCourse, setFilterCourse] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [quizzesRes, coursesRes] = await Promise.all([
        axios.get('/api/admin/quizzes'),
        axios.get('/api/admin/courses')
      ]);
      setQuizzes(quizzesRes.data);
      setCourses(coursesRes.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to load data');
      setLoading(false);
    }
  };

  const handleOpenModal = (quiz = null) => {
    if (quiz) {
      setEditingQuiz(quiz);
      setFormData({
        courseId: quiz.course_id.toString(),
        title: quiz.title,
        description: quiz.description || '',
        difficulty: quiz.difficulty || 'medium'
      });
    } else {
      setEditingQuiz(null);
      setFormData({
        courseId: courses.length > 0 ? courses[0].id.toString() : '',
        title: '',
        description: '',
        difficulty: 'medium'
      });
    }
    setShowModal(true);
    setError('');
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingQuiz(null);
    setFormData({ courseId: '', title: '', description: '', difficulty: 'medium' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      if (editingQuiz) {
        await axios.put(`/api/admin/quizzes/${editingQuiz.id}`, formData);
      } else {
        await axios.post('/api/admin/quizzes', formData);
      }
      handleCloseModal();
      fetchData();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save quiz');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this quiz? All questions will also be deleted.')) {
      return;
    }

    try {
      await axios.delete(`/api/admin/quizzes/${id}`);
      fetchData();
    } catch (err) {
      setError('Failed to delete quiz');
    }
  };

  const filteredQuizzes = filterCourse
    ? quizzes.filter(q => q.course_id.toString() === filterCourse)
    : quizzes;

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
        <h1>Manage Quizzes</h1>
        <button className="btn btn-primary" onClick={() => handleOpenModal()}>
          + Add Quiz
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="filter-section">
        <div className="input-group" style={{ maxWidth: '300px', marginBottom: 0 }}>
          <label>Filter by Course</label>
          <select
            value={filterCourse}
            onChange={(e) => setFilterCourse(e.target.value)}
          >
            <option value="">All Courses</option>
            {courses.map(course => (
              <option key={course.id} value={course.id.toString()}>
                {course.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredQuizzes.length === 0 ? (
        <div className="empty-state">
          <p>No quizzes yet. Create your first quiz!</p>
        </div>
      ) : (
        <div className="items-grid">
          {filteredQuizzes.map((quiz) => (
            <div key={quiz.id} className="item-card">
              <div className="item-content">
                <h3>{quiz.title}</h3>
                <p className="item-subtitle">{quiz.course_title}</p>
                {quiz.description && <p>{quiz.description}</p>}
                <div className="item-meta">
                  <span className="badge badge-info">{quiz.difficulty}</span>
                  <span>Created: {new Date(quiz.created_at).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="item-actions">
                <Link
                  to={`/admin/quizzes/${quiz.id}/questions`}
                  className="btn btn-secondary"
                >
                  Manage Questions
                </Link>
                <button
                  className="btn btn-outline"
                  onClick={() => handleOpenModal(quiz)}
                >
                  Edit
                </button>
                <button
                  className="btn btn-danger"
                  onClick={() => handleDelete(quiz.id)}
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
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingQuiz ? 'Edit Quiz' : 'Add New Quiz'}</h2>
              <button className="modal-close" onClick={handleCloseModal}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <label>Course *</label>
                <select
                  value={formData.courseId}
                  onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
                  required
                >
                  <option value="">Select a course</option>
                  {courses.map(course => (
                    <option key={course.id} value={course.id.toString()}>
                      {course.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="input-group">
                <label>Title *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  placeholder="Quiz title"
                />
              </div>
              <div className="input-group">
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Quiz description"
                  rows={4}
                />
              </div>
              <div className="input-group">
                <label>Difficulty</label>
                <select
                  value={formData.difficulty}
                  onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
              {error && <div className="alert alert-error">{error}</div>}
              <div className="modal-actions">
                <button type="button" className="btn btn-outline" onClick={handleCloseModal}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingQuiz ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminQuizzes;

