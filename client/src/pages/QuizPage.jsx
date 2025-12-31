import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './QuizPage.css';

const QuizPage = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchQuiz();
  }, [quizId]);

  useEffect(() => {
    if (questions.length > 0 && currentQuestionIndex < questions.length) {
      const question = questions[currentQuestionIndex];
      const timeLimit = question.time_limit || 60;
      setTimeLeft(timeLimit);
      setSelectedOption(null);

      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            handleNext();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [currentQuestionIndex, questions]);

  const fetchQuiz = async () => {
    try {
      const response = await axios.get(`/api/students/quiz/${quizId}`);
      setQuiz(response.data.quiz);
      setQuestions(response.data.questions);
      setLoading(false);
    } catch (err) {
      setError('Failed to load quiz');
      setLoading(false);
    }
  };

  const handleOptionSelect = (optionId) => {
    setSelectedOption(optionId);
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      // Save answer
      if (selectedOption) {
        setAnswers([...answers, {
          questionId: questions[currentQuestionIndex].id,
          selectedOptionId: selectedOption
        }]);
      } else {
        // No answer selected, mark as skipped
        setAnswers([...answers, {
          questionId: questions[currentQuestionIndex].id,
          selectedOptionId: null
        }]);
      }
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      // Last question, submit quiz
      handleSubmit();
    }
  };

  const handleSubmit = async () => {
    // Save last answer
    const finalAnswers = selectedOption ? [
      ...answers,
      {
        questionId: questions[currentQuestionIndex].id,
        selectedOptionId: selectedOption
      }
    ] : answers;

    setSubmitting(true);
    try {
      const response = await axios.post('/api/quiz/submit', {
        quizId,
        answers: finalAnswers
      });

      navigate(`/result/${response.data.attemptId}`);
    } catch (err) {
      setError('Failed to submit quiz');
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="quiz-container">
        <div className="loading">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  if (error || !quiz) {
    return (
      <div className="quiz-container">
        <div className="alert alert-error">{error || 'Quiz not found'}</div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <div className="quiz-container">
      <div className="quiz-header">
        <div className="quiz-title">
          <h1>{quiz.title}</h1>
          {quiz.description && <p>{quiz.description}</p>}
        </div>
        <div className="quiz-meta">
          <div className="progress-info">
            <span>Question {currentQuestionIndex + 1} of {questions.length}</span>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progress}%` }}></div>
            </div>
          </div>
          {timeLeft !== null && (
            <div className={`timer ${timeLeft <= 10 ? 'timer-warning' : ''}`}>
              ⏱️ {timeLeft}s
            </div>
          )}
        </div>
      </div>

      <div className="question-card">
        <h2 className="question-text">{currentQuestion.question_text}</h2>
        
        <div className="options-list">
          {currentQuestion.options.map((option) => (
            <button
              key={option.id}
              className={`option-btn ${selectedOption === option.id ? 'selected' : ''}`}
              onClick={() => handleOptionSelect(option.id)}
            >
              <span className="option-label">{String.fromCharCode(65 + currentQuestion.options.indexOf(option))}</span>
              <span className="option-text">{option.option_text}</span>
            </button>
          ))}
        </div>

        <div className="quiz-actions">
          {currentQuestionIndex > 0 && (
            <button
              className="btn btn-outline"
              onClick={() => setCurrentQuestionIndex(currentQuestionIndex - 1)}
            >
              Previous
            </button>
          )}
          <button
            className="btn btn-primary"
            onClick={handleNext}
            disabled={submitting}
          >
            {currentQuestionIndex === questions.length - 1
              ? (submitting ? 'Submitting...' : 'Submit Quiz')
              : 'Next Question'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default QuizPage;

