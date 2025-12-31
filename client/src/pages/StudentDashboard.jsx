import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';

const StudentDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get('/api/students/dashboard');
      setData(response.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to load dashboard data');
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

  const { attempts, courses } = data || { attempts: [], courses: [] };

  const totalAttempts = attempts.length;
  const avgPercentage = attempts.length > 0
    ? (attempts.reduce((sum, a) => sum + a.percentage, 0) / attempts.length).toFixed(1)
    : 0;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>My Dashboard</h1>
        <p>Track your progress and take new quizzes</p>
      </div>

      {/* Statistics */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <h3>{totalAttempts}</h3>
            <p>Total Attempts</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📈</div>
          <div className="stat-content">
            <h3>{avgPercentage}%</h3>
            <p>Average Score</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📚</div>
          <div className="stat-content">
            <h3>{courses.length}</h3>
            <p>Available Courses</p>
          </div>
        </div>
      </div>

      {/* Recent Attempts */}
      <section className="dashboard-section">
        <h2>Recent Quiz Attempts</h2>
        {attempts.length === 0 ? (
          <div className="empty-state">
            <p>No quiz attempts yet. Start taking quizzes to see your progress here!</p>
          </div>
        ) : (
          <div className="attempts-list">
            {attempts.map((attempt) => (
              <Link
                key={attempt.id}
                to={`/result/${attempt.id}`}
                className="attempt-card"
              >
                <div className="attempt-header">
                  <h3>{attempt.quiz_title}</h3>
                  <span className={`badge ${attempt.percentage >= 70 ? 'badge-success' : attempt.percentage >= 50 ? 'badge-warning' : 'badge-danger'}`}>
                    {attempt.percentage.toFixed(1)}%
                  </span>
                </div>
                <p className="attempt-course">{attempt.course_title}</p>
                <div className="attempt-stats">
                  <span>✓ {attempt.correct_answers} Correct</span>
                  <span>✗ {attempt.wrong_answers} Wrong</span>
                  <span>📝 {attempt.total_questions} Questions</span>
                </div>
                <div className="attempt-date">
                  {new Date(attempt.completed_at).toLocaleDateString()}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Available Courses */}
      <section className="dashboard-section">
        <h2>Available Courses & Quizzes</h2>
        {courses.length === 0 ? (
          <div className="empty-state">
            <p>No courses available at the moment.</p>
          </div>
        ) : (
          <div className="courses-list">
            {courses.map((course) => (
              <div key={course.id} className="course-card">
                <div className="course-header">
                  <h3>{course.title}</h3>
                  {course.description && <p>{course.description}</p>}
                </div>
                {course.quizzes && course.quizzes.length > 0 ? (
                  <div className="quizzes-grid">
                    {course.quizzes.map((quiz) => (
                      <Link
                        key={quiz.id}
                        to={`/quiz/${quiz.id}`}
                        className="quiz-card"
                      >
                        <h4>{quiz.title}</h4>
                        {quiz.description && <p>{quiz.description}</p>}
                        <div className="quiz-meta">
                          <span className="badge badge-info">{quiz.difficulty}</span>
                          <span>{quiz.questionCount} Questions</span>
                        </div>
                        <button className="btn btn-primary">Start Quiz</button>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="no-quizzes">No quizzes available for this course</p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default StudentDashboard;

