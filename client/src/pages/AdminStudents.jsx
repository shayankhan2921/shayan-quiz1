import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import './AdminStudents.css';

const AdminStudents = () => {
  const [searchParams] = useSearchParams();
  const studentId = searchParams.get('studentId');
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStudents();
    if (studentId) {
      fetchStudentAttempts(studentId);
    }
  }, [studentId]);

  const fetchStudents = async () => {
    try {
      const response = await axios.get('/api/admin/students');
      setStudents(response.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to load students');
      setLoading(false);
    }
  };

  const fetchStudentAttempts = async (id) => {
    try {
      const response = await axios.get(`/api/admin/students/${id}/attempts`);
      setAttempts(response.data);
      const student = students.find(s => s.id.toString() === id);
      setSelectedStudent(student);
    } catch (err) {
      setError('Failed to load student attempts');
    }
  };

  const handleSearch = async () => {
    try {
      const response = await axios.get(`/api/admin/students?search=${searchTerm}`);
      setStudents(response.data);
    } catch (err) {
      setError('Failed to search students');
    }
  };

  const filteredStudents = searchTerm
    ? students.filter(s =>
        s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.email.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : students;

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="admin-students">
      <div className="page-header">
        <h1>Manage Students</h1>
        <div className="search-box">
          <input
            type="text"
            placeholder="Search students..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          />
          <button className="btn btn-primary" onClick={handleSearch}>
            Search
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="students-layout">
        <div className="students-list">
          <h2>All Students ({filteredStudents.length})</h2>
          {filteredStudents.length === 0 ? (
            <div className="empty-state">
              <p>No students found</p>
            </div>
          ) : (
            <div className="students-cards">
              {filteredStudents.map((student) => (
                <div
                  key={student.id}
                  className={`student-card ${selectedStudent?.id === student.id ? 'selected' : ''}`}
                  onClick={() => {
                    setSelectedStudent(student);
                    fetchStudentAttempts(student.id);
                  }}
                >
                  <div className="student-info">
                    <h3>{student.name}</h3>
                    <p>{student.email}</p>
                    <div className="student-stats">
                      <span>{student.total_attempts || 0} Attempts</span>
                      <span className={`avg-score ${student.avg_percentage >= 70 ? 'good' : student.avg_percentage >= 50 ? 'medium' : 'poor'}`}>
                        Avg: {student.avg_percentage ? student.avg_percentage.toFixed(1) : 0}%
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {selectedStudent && (
          <div className="student-details">
            <div className="details-header">
              <h2>{selectedStudent.name}'s Attempts</h2>
              <button className="btn btn-outline" onClick={() => setSelectedStudent(null)}>
                Close
              </button>
            </div>
            {attempts.length === 0 ? (
              <div className="empty-state">
                <p>No quiz attempts yet</p>
              </div>
            ) : (
              <div className="attempts-list">
                {attempts.map((attempt) => (
                  <div key={attempt.id} className="attempt-card">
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
                      {new Date(attempt.completed_at).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminStudents;

