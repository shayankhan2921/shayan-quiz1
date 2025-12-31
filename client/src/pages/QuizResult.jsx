import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import './QuizResult.css';

const QuizResult = () => {
  const { attemptId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchResult();
  }, [attemptId]);

  const fetchResult = async () => {
    try {
      const response = await axios.get(`/api/students/attempt/${attemptId}`);
      setData(response.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to load quiz result');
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

  if (error || !data) {
    return <div className="alert alert-error">{error || 'Result not found'}</div>;
  }

  const { attempt, answers } = data;
  const percentage = parseFloat(attempt.percentage);

  return (
    <div className="result-container">
      <div className="result-header">
        <h1>Quiz Results</h1>
        <Link to="/student" className="btn btn-outline">Back to Dashboard</Link>
      </div>

      <div className="result-summary">
        <div className="summary-card">
          <h2>{attempt.quiz_title}</h2>
          <p className="course-name">{attempt.course_title}</p>
          
          <div className={`score-circle ${percentage >= 70 ? 'excellent' : percentage >= 50 ? 'good' : 'poor'}`}>
            <div className="score-value">{percentage.toFixed(1)}%</div>
            <div className="score-label">Score</div>
          </div>

          <div className="result-stats">
            <div className="stat-item">
              <span className="stat-label">Correct</span>
              <span className="stat-value correct">{attempt.correct_answers}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Wrong</span>
              <span className="stat-value wrong">{attempt.wrong_answers}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Total</span>
              <span className="stat-value">{attempt.total_questions}</span>
            </div>
          </div>

          <div className="result-date">
            Completed on {new Date(attempt.completed_at).toLocaleString()}
          </div>
        </div>
      </div>

      <div className="answers-review">
        <h2>Answer Review</h2>
        <div className="answers-list">
          {answers.map((answer, index) => (
            <div
              key={answer.id}
              className={`answer-card ${answer.is_correct ? 'correct' : 'incorrect'}`}
            >
              <div className="answer-header">
                <h3>Question {index + 1}</h3>
                <span className={`badge ${answer.is_correct ? 'badge-success' : 'badge-danger'}`}>
                  {answer.is_correct ? '✓ Correct' : '✗ Incorrect'}
                </span>
              </div>
              <p className="question-text">{answer.question_text}</p>
              <div className="answer-details">
                <div className="answer-option">
                  <strong>Your Answer:</strong>
                  <span className={answer.is_correct ? 'correct-text' : 'wrong-text'}>
                    {answer.selected_option_text || 'Not answered'}
                  </span>
                </div>
                {!answer.is_correct && answer.correct_option_text && (
                  <div className="answer-option">
                    <strong>Correct Answer:</strong>
                    <span className="correct-text">{answer.correct_option_text}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default QuizResult;

