const express = require('express');
const router = express.Router();
const db = require('../database');
const { authenticateAdmin } = require('../middleware/auth');

// Dashboard statistics
router.get('/dashboard', authenticateAdmin, (req, res) => {
  const database = db.getDb();

  const stats = {};

  // Total counts
  database.get('SELECT COUNT(*) as count FROM students', [], (err, row) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    stats.totalStudents = row.count;

    database.get('SELECT COUNT(*) as count FROM courses', [], (err, row) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      stats.totalCourses = row.count;

      database.get('SELECT COUNT(*) as count FROM quizzes', [], (err, row) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        stats.totalQuizzes = row.count;

        database.get('SELECT COUNT(*) as count FROM quiz_attempts', [], (err, row) => {
          if (err) return res.status(500).json({ error: 'Database error' });
          stats.totalAttempts = row.count;

          // Course-wise statistics
          database.all(`
            SELECT 
              c.id,
              c.title,
              COUNT(DISTINCT q.id) as quiz_count,
              COUNT(DISTINCT qa.id) as attempt_count,
              AVG(qa.percentage) as avg_percentage
            FROM courses c
            LEFT JOIN quizzes q ON c.id = q.course_id
            LEFT JOIN quiz_attempts qa ON q.id = qa.quiz_id
            GROUP BY c.id
            ORDER BY c.id
          `, [], (err, courseStats) => {
            if (err) return res.status(500).json({ error: 'Database error' });
            stats.courseStats = courseStats;

            // Student performance
            database.all(`
              SELECT 
                s.id,
                s.name,
                s.email,
                COUNT(qa.id) as total_attempts,
                AVG(qa.percentage) as avg_percentage,
                MAX(qa.percentage) as best_score
              FROM students s
              LEFT JOIN quiz_attempts qa ON s.id = qa.student_id
              GROUP BY s.id
              ORDER BY s.id
            `, [], (err, studentStats) => {
              if (err) return res.status(500).json({ error: 'Database error' });
              stats.studentStats = studentStats;

              res.json(stats);
            });
          });
        });
      });
    });
  });
});

// Courses CRUD
router.get('/courses', authenticateAdmin, (req, res) => {
  const database = db.getDb();
  database.all('SELECT * FROM courses ORDER BY id DESC', [], (err, courses) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json(courses);
  });
});

router.post('/courses', authenticateAdmin, (req, res) => {
  const { title, description } = req.body;
  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }

  const database = db.getDb();
  database.run(
    'INSERT INTO courses (title, description) VALUES (?, ?)',
    [title, description || ''],
    function(err) {
      if (err) return res.status(500).json({ error: 'Database error' });
      res.json({ id: this.lastID, title, description });
    }
  );
});

router.put('/courses/:id', authenticateAdmin, (req, res) => {
  const { id } = req.params;
  const { title, description } = req.body;

  const database = db.getDb();
  database.run(
    'UPDATE courses SET title = ?, description = ? WHERE id = ?',
    [title, description, id],
    function(err) {
      if (err) return res.status(500).json({ error: 'Database error' });
      res.json({ id, title, description });
    }
  );
});

router.delete('/courses/:id', authenticateAdmin, (req, res) => {
  const { id } = req.params;
  const database = db.getDb();
  database.run('DELETE FROM courses WHERE id = ?', [id], function(err) {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json({ success: true });
  });
});

// Quizzes CRUD
router.get('/quizzes', authenticateAdmin, (req, res) => {
  const database = db.getDb();
  const courseId = req.query.courseId;

  let query = `
    SELECT q.*, c.title as course_title 
    FROM quizzes q
    JOIN courses c ON q.course_id = c.id
  `;
  const params = [];

  if (courseId) {
    query += ' WHERE q.course_id = ?';
    params.push(courseId);
  }

  query += ' ORDER BY q.id DESC';

  database.all(query, params, (err, quizzes) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json(quizzes);
  });
});

router.post('/quizzes', authenticateAdmin, (req, res) => {
  const { courseId, title, description, difficulty } = req.body;
  if (!courseId || !title) {
    return res.status(400).json({ error: 'Course ID and title are required' });
  }

  const database = db.getDb();
  database.run(
    'INSERT INTO quizzes (course_id, title, description, difficulty) VALUES (?, ?, ?, ?)',
    [courseId, title, description || '', difficulty || 'medium'],
    function(err) {
      if (err) return res.status(500).json({ error: 'Database error' });
      res.json({ id: this.lastID, courseId, title, description, difficulty });
    }
  );
});

router.put('/quizzes/:id', authenticateAdmin, (req, res) => {
  const { id } = req.params;
  const { title, description, difficulty } = req.body;

  const database = db.getDb();
  database.run(
    'UPDATE quizzes SET title = ?, description = ?, difficulty = ? WHERE id = ?',
    [title, description, difficulty, id],
    function(err) {
      if (err) return res.status(500).json({ error: 'Database error' });
      res.json({ id, title, description, difficulty });
    }
  );
});

router.delete('/quizzes/:id', authenticateAdmin, (req, res) => {
  const { id } = req.params;
  const database = db.getDb();
  database.run('DELETE FROM quizzes WHERE id = ?', [id], function(err) {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json({ success: true });
  });
});

// Questions CRUD
router.get('/quizzes/:quizId/questions', authenticateAdmin, (req, res) => {
  const database = db.getDb();
  const quizId = req.params.quizId;

  database.all(`
    SELECT 
      q.*,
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
    if (err) return res.status(500).json({ error: 'Database error' });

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

    res.json(formattedQuestions);
  });
});

router.post('/quizzes/:quizId/questions', authenticateAdmin, (req, res) => {
  const database = db.getDb();
  const quizId = req.params.quizId;
  const { questionText, timeLimit, options } = req.body;

  if (!questionText || !options || !Array.isArray(options) || options.length < 2) {
    return res.status(400).json({ error: 'Question text and at least 2 options required' });
  }

  const hasCorrect = options.some(opt => opt.isCorrect);
  if (!hasCorrect) {
    return res.status(400).json({ error: 'At least one option must be marked as correct' });
  }

  database.serialize(() => {
    database.run(
      'INSERT INTO questions (quiz_id, question_text, time_limit) VALUES (?, ?, ?)',
      [quizId, questionText, timeLimit || 60],
      function(err) {
        if (err) return res.status(500).json({ error: 'Database error' });
        const questionId = this.lastID;

        // Insert options
        const optionPromises = options.map(option => {
          return new Promise((resolve, reject) => {
            database.run(
              'INSERT INTO options (question_id, option_text, is_correct) VALUES (?, ?, ?)',
              [questionId, option.optionText, option.isCorrect ? 1 : 0],
              (err) => {
                if (err) reject(err);
                else resolve();
              }
            );
          });
        });

        Promise.all(optionPromises)
          .then(() => {
            res.json({ id: questionId, questionText, timeLimit, options });
          })
          .catch(() => {
            res.status(500).json({ error: 'Error inserting options' });
          });
      }
    );
  });
});

router.put('/questions/:id', authenticateAdmin, (req, res) => {
  const database = db.getDb();
  const questionId = req.params.id;
  const { questionText, timeLimit, options } = req.body;

  database.serialize(() => {
    database.run(
      'UPDATE questions SET question_text = ?, time_limit = ? WHERE id = ?',
      [questionText, timeLimit, questionId],
      (err) => {
        if (err) return res.status(500).json({ error: 'Database error' });

        // Delete old options and insert new ones
        database.run('DELETE FROM options WHERE question_id = ?', [questionId], (err) => {
          if (err) return res.status(500).json({ error: 'Database error' });

          if (options && Array.isArray(options)) {
            const optionPromises = options.map(option => {
              return new Promise((resolve, reject) => {
                database.run(
                  'INSERT INTO options (question_id, option_text, is_correct) VALUES (?, ?, ?)',
                  [questionId, option.optionText, option.isCorrect ? 1 : 0],
                  (err) => {
                    if (err) reject(err);
                    else resolve();
                  }
                );
              });
            });

            Promise.all(optionPromises)
              .then(() => res.json({ id: questionId, questionText, timeLimit, options }))
              .catch(() => res.status(500).json({ error: 'Error updating options' }));
          } else {
            res.json({ id: questionId, questionText, timeLimit });
          }
        });
      }
    );
  });
});

router.delete('/questions/:id', authenticateAdmin, (req, res) => {
  const database = db.getDb();
  const questionId = req.params.id;
  database.run('DELETE FROM questions WHERE id = ?', [questionId], function(err) {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json({ success: true });
  });
});

// Students management
router.get('/students', authenticateAdmin, (req, res) => {
  const database = db.getDb();
  const search = req.query.search;

  let query = `
    SELECT 
      s.id,
      s.name,
      s.email,
      s.created_at,
      COUNT(DISTINCT qa.id) as total_attempts,
      AVG(qa.percentage) as avg_percentage
    FROM students s
    LEFT JOIN quiz_attempts qa ON s.id = qa.student_id
  `;
  const params = [];

  if (search) {
    query += ' WHERE s.name LIKE ? OR s.email LIKE ?';
    params.push(`%${search}%`, `%${search}%`);
  }

  query += ' GROUP BY s.id ORDER BY s.id DESC';

  database.all(query, params, (err, students) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json(students);
  });
});

router.get('/students/:id/attempts', authenticateAdmin, (req, res) => {
  const database = db.getDb();
  const studentId = req.params.id;

  database.all(`
    SELECT 
      qa.*,
      q.title as quiz_title,
      c.title as course_title
    FROM quiz_attempts qa
    JOIN quizzes q ON qa.quiz_id = q.id
    JOIN courses c ON q.course_id = c.id
    WHERE qa.student_id = ?
    ORDER BY qa.completed_at DESC
  `, [studentId], (err, attempts) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json(attempts);
  });
});

module.exports = router;

