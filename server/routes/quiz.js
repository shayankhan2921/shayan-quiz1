const express = require('express');
const router = express.Router();
const db = require('../database');
const { authenticateToken } = require('../middleware/auth');

// Submit quiz attempt
router.post('/submit', authenticateToken, (req, res) => {
  const database = db.getDb();
  const studentId = req.user.id;
  const { quizId, answers } = req.body;

  if (!quizId || !answers || !Array.isArray(answers)) {
    return res.status(400).json({ error: 'Invalid quiz submission' });
  }

  // Get all questions for the quiz
  database.all('SELECT id FROM questions WHERE quiz_id = ?', [quizId], (err, questions) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    const totalQuestions = questions.length;
    let correctAnswers = 0;
    let wrongAnswers = 0;

    // Process answers
    database.serialize(() => {
      // Create quiz attempt
      database.run(`
        INSERT INTO quiz_attempts (student_id, quiz_id, total_questions)
        VALUES (?, ?, ?)
      `, [studentId, quizId, totalQuestions], function(err) {
        if (err) {
          return res.status(500).json({ error: 'Error creating attempt' });
        }

        const attemptId = this.lastID;
        const answerPromises = [];

        // Process each answer
        answers.forEach((answer) => {
          const { questionId, selectedOptionId } = answer;
          
          // Check if answer is correct
          database.get(`
            SELECT is_correct FROM options 
            WHERE id = ? AND question_id = ?
          `, [selectedOptionId, questionId], (err, option) => {
            if (err || !option) {
              wrongAnswers++;
              return;
            }

            const isCorrect = option.is_correct === 1;
            if (isCorrect) {
              correctAnswers++;
            } else {
              wrongAnswers++;
            }

            // Insert answer
            database.run(`
              INSERT INTO answers (attempt_id, question_id, selected_option_id, is_correct)
              VALUES (?, ?, ?, ?)
            `, [attemptId, questionId, selectedOptionId, isCorrect ? 1 : 0], (err) => {
              if (err) {
                console.error('Error inserting answer:', err);
              }
            });
          });
        });

        // Wait a bit for all answers to be processed, then update attempt
        setTimeout(() => {
          const percentage = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0;
          
          database.run(`
            UPDATE quiz_attempts 
            SET score = ?, correct_answers = ?, wrong_answers = ?, percentage = ?
            WHERE id = ?
          `, [correctAnswers, correctAnswers, wrongAnswers, percentage, attemptId], (err) => {
            if (err) {
              return res.status(500).json({ error: 'Error updating attempt' });
            }

            res.json({
              attemptId,
              score: correctAnswers,
              totalQuestions,
              correctAnswers,
              wrongAnswers,
              percentage: percentage.toFixed(2)
            });
          });
        }, 500);
      });
    });
  });
});

module.exports = router;

