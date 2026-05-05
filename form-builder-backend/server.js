require('dotenv').config();

const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const initializeDatabase = require('./db');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Allowed file types: JPEG, PNG, GIF, PDF, DOC, DOCX'));
    }
  }
});

const app = express();
const port = Number(process.env.PORT || 5000);

async function startServer() {
  const pool = await initializeDatabase();

  app.use(cors({
    origin: process.env.FRONTEND_ORIGIN
      ? process.env.FRONTEND_ORIGIN.split(',').map((origin) => origin.trim())
      : true,
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }));
  app.use(bodyParser.json());

  app.use((req, res, next) => {
    req.pool = pool;
    next();
  });

  app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({ error: 'Internal server error', details: process.env.NODE_ENV === 'development' ? err.message : undefined });
  });

  app.use('/uploads', express.static(uploadDir, {
    setHeaders: (res, filePath, stat) => {
      const extension = path.extname(filePath).toLowerCase();
      const mimeTypes = {
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.png': 'image/png',
        '.gif': 'image/gif',
        '.pdf': 'application/pdf',
        '.doc': 'application/msword',
        '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      };
      res.setHeader('Content-Type', mimeTypes[extension] || 'application/octet-stream');
      const disposition = res.req.query.preview === 'true' ? 'inline' : 'attachment';
      res.setHeader('Content-Disposition', `${disposition}; filename="${path.basename(filePath)}"`);
    }
  }));

  app.get('/', (req, res) => {
    res.send('Form Builder API');
  });

  app.post('/api/forms', async (req, res) => {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const { title, description, fields = [] } = req.body;

      // Validate required fields
      if (!title) {
        throw new Error('Form title is required');
      }

      const formResult = await client.query(
        'INSERT INTO forms (title, description) VALUES ($1, $2) RETURNING id',
        [title, description]
      );
      const formId = formResult.rows[0].id;

      for (const field of fields) {
        if (!field.field_type || !field.field_key || (!field.field_label && field.field_type !== 'section')) {
          throw new Error(`Invalid field data: field_type, field_key, and field_label (for non-section fields) are required`);
        }
        await client.query(
          `INSERT INTO form_fields (
            form_id, field_type, field_key, field_label, 
            field_placeholder, field_required, field_options, field_order, 
            field_columns, field_rows, is_section, labeled_rows,
            default_value, min, max, min_date, max_date, custom_email_regex
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)`,
          [
            formId,
            field.field_type,
            field.field_key,
            field.field_label,
            field.field_placeholder || '',
            field.field_required || false,
            field.field_options ? JSON.stringify(field.field_options) : null,
            field.field_order || 0,
            field.field_columns ? JSON.stringify(field.field_columns) : null,
            field.hasOwnProperty('field_rows') ? field.field_rows : 1,
            field.field_type === 'section',
            field.labeled_rows ? JSON.stringify(field.labeled_rows) : null,
            field.default_value || null,
            field.min || null,
            field.max || null,
            field.min_date || null,
            field.max_date || null,
            field.custom_email_regex || null
          ]
        );
      }

      await client.query('COMMIT');
      return res.status(201).json({
        success: true,
        message: 'Form created successfully',
        formId
      });
    } catch (err) {
      await client.query('ROLLBACK');
      console.error('Error creating form:', err);
      return res.status(500).json({
        error: 'Failed to create form',
        details: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
      });
    } finally {
      client.release();
    }
  });

  app.get('/api/forms', async (req, res) => {
    try {
      const result = await req.pool.query(`
        SELECT f.*, COUNT(r.id) as response_count 
        FROM forms f
        LEFT JOIN form_responses r ON f.id = r.form_id
        GROUP BY f.id
        ORDER BY f.created_at DESC
      `);
      return res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to fetch forms' });
    }
  });

  app.get('/api/forms/:id', async (req, res) => {
    try {
      const formId = req.params.id;

      const formResult = await req.pool.query('SELECT * FROM forms WHERE id = $1', [formId]);
      if (formResult.rows.length === 0) {
        return res.status(404).json({ error: 'Form not found' });
      }

      const fieldsResult = await pool.query(
      'SELECT id, form_id, field_type, field_key, field_label, field_placeholder, field_required, field_options, field_order, field_columns, field_rows, labeled_rows, default_value, min, max, min_date, max_date, custom_email_regex FROM form_fields WHERE form_id = $1 ORDER BY field_order',
      [formId]
      );

      const responseCountResult = await req.pool.query(
        'SELECT COUNT(*) FROM form_responses WHERE form_id = $1',
        [formId]
      );

      res.json({
        ...formResult.rows[0],
        fields: fieldsResult.rows,
        response_count: parseInt(responseCountResult.rows[0].count)
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to fetch form' });
    }
  });

  app.get('/api/forms/:id/responses', async (req, res) => {
    try {
      const formId = req.params.id;

      const formResult = await req.pool.query('SELECT * FROM forms WHERE id = $1', [formId]);
      if (formResult.rows.length === 0) {
        return res.status(404).json({ error: 'Form not found' });
      }

      const responsesResult = await req.pool.query(
        'SELECT * FROM form_responses WHERE form_id = $1 ORDER BY submitted_at DESC',
        [formId]
      );

      const responsesWithData = await Promise.all(
        responsesResult.rows.map(async (response) => {
          const responseData = await req.pool.query(
            `SELECT rd.*, ff.field_label, ff.field_type 
             FROM response_data rd
             JOIN form_fields ff ON rd.field_id = ff.id
             WHERE rd.response_id = $1`,
            [response.id]
          );

          return {
            ...response,
            responses: responseData.rows
          };
        })
      );

      res.json({
        form: formResult.rows[0],
        responses: responsesWithData
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to fetch form responses' });
    }
  });

  app.get('/api/responses/:id', async (req, res) => {
    try {
      const responseId = req.params.id;

      const responseResult = await req.pool.query(
        'SELECT fr.*, f.title as form_title FROM form_responses fr JOIN forms f ON fr.form_id = f.id WHERE fr.id = $1',
        [responseId]
      );

      if (responseResult.rows.length === 0) {
        return res.status(404).json({ error: 'Response not found' });
      }

      const responseData = await req.pool.query(
        `SELECT rd.*, ff.field_label, ff.field_type 
         FROM response_data rd
         JOIN form_fields ff ON rd.field_id = ff.id
         WHERE rd.response_id = $1`,
        [responseId]
      );

      res.json({
        ...responseResult.rows[0],
        responses: responseData.rows
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to fetch response' });
    }
  });

  app.put('/api/forms/:id', async (req, res) => {
    const client = await req.pool.connect();
    try {
      await client.query('BEGIN');
      const formId = req.params.id;
      const { title, description, fields } = req.body;

      await client.query(
        'UPDATE forms SET title = $1, description = $2 WHERE id = $3',
        [title, description, formId]
      );

      await client.query('DELETE FROM form_fields WHERE form_id = $1', [formId]);

      for (const field of fields) {
        await client.query(
          `INSERT INTO form_fields (
            form_id, field_type, field_key, field_label, 
            field_placeholder, field_required, field_options, field_order, 
            field_columns, field_rows, is_section, labeled_rows,
            default_value, min, max, min_date, max_date, custom_email_regex
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)`,
          [
            formId,
            field.field_type,
            field.field_key,
            field.field_label,
            field.field_placeholder || '',
            field.field_required || false,
            field.field_options ? JSON.stringify(field.field_options) : null,
            field.field_order || 0,
            field.field_columns ? JSON.stringify(field.field_columns) : null,
            field.hasOwnProperty('field_rows') ? field.field_rows : 1,
            field.field_type === 'section',
            field.labeled_rows ? JSON.stringify(field.labeled_rows) : null,
            field.default_value || null,
            field.min || null,
            field.max || null,
            field.min_date || null,
            field.max_date || null,
            field.custom_email_regex || null
          ]
        );
      }

      await client.query('COMMIT');
      return res.json({
        success: true,
        message: 'Form updated successfully'
      });
    } catch (err) {
      await client.query('ROLLBACK');
      console.error('Error updating form:', err);
      return res.status(500).json({
        error: 'Failed to update form',
        details: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
      });
    } finally {
      client.release();
    }
  });

  app.post('/api/forms/:id/responses', upload.any(), async (req, res) => {
    const client = await req.pool.connect();
    try {
      await client.query('BEGIN');
      const formId = req.params.id;
      const responses = req.body.responses ? JSON.parse(req.body.responses) : {};

      const fileResponses = {};
      if (req.files && req.files.length > 0) {
        req.files.forEach(file => {
          const fieldId = file.fieldname;
          fileResponses[fieldId] = file.filename;
        });
      }

      const responseResult = await client.query(
        'INSERT INTO form_responses (form_id) VALUES ($1) RETURNING *',
        [formId]
      );
      const responseId = responseResult.rows[0].id;

      const fieldsResult = await client.query(
        'SELECT id, field_type FROM form_fields WHERE form_id = $1',
        [formId]
      );
      const tableFields = fieldsResult.rows
        .filter(field => field.field_type === 'table')
        .map(field => field.id);

      const allResponses = { ...responses, ...fileResponses };
      for (const fieldId in allResponses) {
        let valueToStore = allResponses[fieldId];

        if (tableFields.includes(parseInt(fieldId))) {
          try {
            let tableData;
            if (typeof valueToStore === 'string') {
              if (valueToStore === '[object Object]') {
                throw new Error('Invalid JSON string: [object Object]');
              }
              tableData = JSON.parse(valueToStore);
            } else if (typeof valueToStore === 'object' && valueToStore !== null) {
              tableData = valueToStore;
            } else {
              throw new Error('Table data must be an object or valid JSON string');
            }

            // Get the field definition to include static row data
            const fieldDefResult = await client.query(
              'SELECT labeled_rows FROM form_fields WHERE id = $1',
              [fieldId]
            );
            const fieldDef = fieldDefResult.rows[0];

            valueToStore = JSON.stringify(tableData);
          } catch (err) {
            console.error('Error processing table data for field', fieldId, err);
            throw new Error(`Invalid table data for field ${fieldId}: ${err.message}`);
          }
        }

        await client.query(
          'INSERT INTO response_data (response_id, field_id, field_value) VALUES ($1, $2, $3)',
          [responseId, fieldId, valueToStore]
        );
      }

      await client.query('COMMIT');
      res.status(201).json({
        success: true,
        message: 'Response submitted successfully',
        responseId: responseId
      });
    } catch (err) {
      await client.query('ROLLBACK');
      console.error('Error submitting response:', err);

      if (req.files && req.files.length > 0) {
        req.files.forEach(file => {
          try {
            fs.unlinkSync(path.join(uploadDir, file.filename));
          } catch (unlinkErr) {
            console.error('Error cleaning up file:', unlinkErr);
          }
        });
      }

      res.status(500).json({
        error: err.message || 'Failed to submit response',
        details: process.env.NODE_ENV === 'development' ? err.stack : undefined
      });
    } finally {
      client.release();
    }
  });

  app.delete('/api/forms/:id', async (req, res) => {
    const client = await req.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(`
        DELETE FROM response_data 
        WHERE response_id IN (
          SELECT id FROM form_responses WHERE form_id = $1
        )`,
        [req.params.id]
      );
      await client.query('DELETE FROM form_responses WHERE form_id = $1', [req.params.id]);
      await client.query('DELETE FROM form_fields WHERE form_id = $1', [req.params.id]);
      await client.query('DELETE FROM forms WHERE id = $1', [req.params.id]);
      await client.query('COMMIT');
      res.status(204).send();
    } catch (err) {
      await client.query('ROLLBACK');
      console.error('Error deleting form:', err);
      res.status(500).json({ error: 'Failed to delete form' });
    } finally {
      client.release();
    }
  });

  app.delete('/api/responses/:id', async (req, res) => {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const responseId = req.params.id;
      await client.query(
        'DELETE FROM response_data WHERE response_id = $1',
        [responseId]
      );
      const result = await client.query(
        'DELETE FROM form_responses WHERE id = $1 RETURNING *',
        [responseId]
      );
      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Response not found' });
      }
      await client.query('COMMIT');
      res.status(204).end();
    } catch (err) {
      await client.query('ROLLBACK');
      console.error('Error deleting response:', err);
      res.status(500).json({ error: 'Failed to delete response' });
    } finally {
      client.release();
    }
  });

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on port ${port}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
