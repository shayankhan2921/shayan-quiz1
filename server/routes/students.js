const express = require('express');
const router = express.Router();
const db = require('../database');
const { authenticateToken } = require('../middleware/auth');

// Get student dashboard data
router.get('/dashboard', authenticateToken, (req, res) => {
  const database = db.getDb();
  const studentId = req.user.id;

  // Get all quiz attempts for the student
  const query = `
    SELECT 
      qa.*,
      q.title as quiz_title,
      q.description as quiz_description,
      c.title as course_title,
      c.id as course_id
    FROM quiz_attempts qa
    JOIN quizzes q ON qa.quiz_id = q.id
    JOIN courses c ON q.course_id = c.id
    WHERE qa.student_id = ?
    ORDER BY qa.completed_at DESC
  `;

  database.all(query, [studentId], (err, attempts) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    // Get available courses and quizzes
    database.all(`
      SELECT 
        c.id as course_id,
        c.title as course_title,
        c.description as course_description,
        q.id as quiz_id,
        q.title as quiz_title,
        q.description as quiz_description,
        q.difficulty,
        (SELECT COUNT(*) FROM questions WHERE quiz_id = q.id) as question_count
      FROM courses c
      LEFT JOIN quizzes q ON c.id = q.course_id
      ORDER BY c.id, q.id
    `, [], (err, courses) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      // Organize courses and quizzes
      const coursesMap = {};
      courses.forEach(item => {
        if (!coursesMap[item.course_id]) {
          coursesMap[item.course_id] = {
            id: item.course_id,
            title: item.course_title,
            description: item.course_description,
            quizzes: []
          };
        }
        if (item.quiz_id) {
          coursesMap[item.course_id].quizzes.push({
            id: item.quiz_id,
            title: item.quiz_title,
            description: item.quiz_description,
            difficulty: item.difficulty,
            questionCount: item.question_count
          });
        }
      });

      res.json({
        attempts,
        courses: Object.values(coursesMap)
      });
    });
  });
});

// Get quiz details for taking
router.get('/quiz/:quizId', authenticateToken, (req, res) => {
  const database = db.getDb();
  const quizId = req.params.quizId;

  // Get quiz with questions and options
  database.get('SELECT * FROM quizzes WHERE id = ?', [quizId], (err, quiz) => {
    if (err || !quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }

    database.all(`
      SELECT 
        q.id,
        q.question_text,
        q.time_limit,
        GROUP_CONCAT(
          json_object(
            'id', o.id,
            'option_text', o.option_text,
            'is_correct', o.is_correct
          )
        ) as options
      FROM questions q
      LEFT JOIN options o ON q.id = o.question_id
      WHERE q.quiz_id = ?
      GROUP BY q.id
      ORDER BY q.id
    `, [quizId], (err, questions) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      // Parse options JSON
      const formattedQuestions = questions.map(q => ({
        ...q,
        options: q.options ? q.options.split(',').map(opt => {
          try {
            return JSON.parse(opt);
          } catch {
            return null;
          }
        }).filter(Boolean) : []
      }));

      res.json({
        quiz,
        questions: formattedQuestions
      });
    });
  });
});

// Get attempt details with answers
router.get('/attempt/:attemptId', authenticateToken, (req, res) => {
  const database = db.getDb();
  const attemptId = req.params.attemptId;
  const studentId = req.user.id;

  database.get(`
    SELECT qa.*, q.title as quiz_title, c.title as course_title
    FROM quiz_attempts qa
    JOIN quizzes q ON qa.quiz_id = q.id
    JOIN courses c ON q.course_id = c.id
    WHERE qa.id = ? AND qa.student_id = ?
  `, [attemptId, studentId], (err, attempt) => {
    if (err || !attempt) {
      return res.status(404).json({ error: 'Attempt not found' });
    }

    // Get answers
    database.all(`
      SELECT 
        a.*,
        q.question_text,
        o_selected.option_text as selected_option_text,
        o_correct.option_text as correct_option_text,
        o_correct.id as correct_option_id
      FROM answers a
      JOIN questions q ON a.question_id = q.id
      LEFT JOIN options o_selected ON a.selected_option_id = o_selected.id
      LEFT JOIN options o_correct ON o_correct.question_id = q.id AND o_correct.is_correct = 1
      WHERE a.attempt_id = ?
      ORDER BY a.id
    `, [attemptId], (err, answers) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      res.json({
        attempt,
        answers
      });
    });
  });
});

module.exports = router;

