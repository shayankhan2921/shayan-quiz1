import { useState, useEffect } from 'react';
import axios from 'axios';
import './AdminCRUD.css';

const AdminCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [formData, setFormData] = useState({ title: '', description: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await axios.get('/api/admin/courses');
      setCourses(response.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to load courses');
      setLoading(false);
    }
  };

  const handleOpenModal = (course = null) => {
    if (course) {
      setEditingCourse(course);
      setFormData({ title: course.title, description: course.description || '' });
    } else {
      setEditingCourse(null);
      setFormData({ title: '', description: '' });
    }
    setShowModal(true);
    setError('');
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingCourse(null);
    setFormData({ title: '', description: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      if (editingCourse) {
        await axios.put(`/api/admin/courses/${editingCourse.id}`, formData);
      } else {
        await axios.post('/api/admin/courses', formData);
      }
      handleCloseModal();
      fetchCourses();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save course');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this course? All quizzes in this course will also be deleted.')) {
      return;
    }

    try {
      await axios.delete(`/api/admin/courses/${id}`);
      fetchCourses();
    } catch (err) {
      setError('Failed to delete course');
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
        <h1>Manage Courses</h1>
        <button className="btn btn-primary" onClick={() => handleOpenModal()}>
          + Add Course
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {courses.length === 0 ? (
        <div className="empty-state">
          <p>No courses yet. Create your first course!</p>
        </div>
      ) : (
        <div className="items-grid">
          {courses.map((course) => (
            <div key={course.id} className="item-card">
              <div className="item-content">
                <h3>{course.title}</h3>
                {course.description && <p>{course.description}</p>}
                <div className="item-meta">
                  Created: {new Date(course.created_at).toLocaleDateString()}
                </div>
              </div>
              <div className="item-actions">
                <button
                  className="btn btn-outline"
                  onClick={() => handleOpenModal(course)}
                >
                  Edit
                </button>
                <button
                  className="btn btn-danger"
                  onClick={() => handleDelete(course.id)}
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
              <h2>{editingCourse ? 'Edit Course' : 'Add New Course'}</h2>
              <button className="modal-close" onClick={handleCloseModal}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <label>Title *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  placeholder="Course title"
                />
              </div>
              <div className="input-group">
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Course description"
                  rows={4}
                />
              </div>
              {error && <div className="alert alert-error">{error}</div>}
              <div className="modal-actions">
                <button type="button" className="btn btn-outline" onClick={handleCloseModal}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingCourse ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCourses;

