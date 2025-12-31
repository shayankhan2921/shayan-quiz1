import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get('/api/admin/dashboard');
      setStats(response.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to load dashboard statistics');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  if (error) {
    return <div className="alert alert-error">{error}</div>;
  }

  return (
    <div className="admin-dashboard">
      <div className="dashboard-header">
        <h1>Admin Dashboard</h1>
        <p>Overview of the quiz platform</p>
      </div>

      {/* Main Statistics */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-content">
            <h3>{stats.totalStudents}</h3>
            <p>Total Students</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📚</div>
          <div className="stat-content">
            <h3>{stats.totalCourses}</h3>
            <p>Total Courses</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📝</div>
          <div className="stat-content">
            <h3>{stats.totalQuizzes}</h3>
            <p>Total Quizzes</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🎯</div>
          <div className="stat-content">
            <h3>{stats.totalAttempts}</h3>
            <p>Total Attempts</p>
          </div>
        </div>
      </div>

      {/* Course Statistics */}
      <section className="dashboard-section">
        <h2>Course Performance</h2>
        {stats.courseStats && stats.courseStats.length > 0 ? (
          <div className="course-stats-grid">
            {stats.courseStats.map((course) => (
              <div key={course.id} className="course-stat-card">
                <h3>{course.title}</h3>
                <div className="course-metrics">
                  <div className="metric">
                    <span className="metric-label">Quizzes</span>
                    <span className="metric-value">{course.quiz_count}</span>
                  </div>
                  <div className="metric">
                    <span className="metric-label">Attempts</span>
                    <span className="metric-value">{course.attempt_count}</span>
                  </div>
                  <div className="metric">
                    <span className="metric-label">Avg Score</span>
                    <span className="metric-value">
                      {course.avg_percentage ? course.avg_percentage.toFixed(1) : 0}%
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>No courses available. <Link to="/admin/courses">Create a course</Link></p>
          </div>
        )}
      </section>

      {/* Top Students */}
      <section className="dashboard-section">
        <h2>Student Performance</h2>
        {stats.studentStats && stats.studentStats.length > 0 ? (
          <div className="students-table">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Email</th>
                  <th>Attempts</th>
                  <th>Avg Score</th>
                  <th>Best Score</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {stats.studentStats.slice(0, 10).map((student) => (
                  <tr key={student.id}>
                    <td>{student.name}</td>
                    <td>{student.email}</td>
                    <td>{student.total_attempts || 0}</td>
                    <td>
                      <span className={`score-badge ${student.avg_percentage >= 70 ? 'good' : student.avg_percentage >= 50 ? 'medium' : 'poor'}`}>
                        {student.avg_percentage ? student.avg_percentage.toFixed(1) : 0}%
                      </span>
                    </td>
                    <td>
                      <span className="score-badge">
                        {student.best_score ? student.best_score.toFixed(1) : 0}%
                      </span>
                    </td>
                    <td>
                      <Link to={`/admin/students?studentId=${student.id}`} className="btn-link">
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {stats.studentStats.length > 10 && (
              <div className="table-footer">
                <Link to="/admin/students" className="btn btn-outline">
                  View All Students
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="empty-state">
            <p>No students registered yet.</p>
          </div>
        )}
      </section>
    </div>
  );
};

export default AdminDashboard;

