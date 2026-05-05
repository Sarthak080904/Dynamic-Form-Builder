import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container, Typography, Paper, TextField, Button, FormControl,
  InputLabel, Select, MenuItem, FormControlLabel, Checkbox,
  RadioGroup, Radio, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, CircularProgress, Box, Alert, IconButton, Chip
} from '@mui/material';
import { ArrowBack, Visibility, Delete } from '@mui/icons-material';
import API_BASE_URL from '../config/api';

const FormView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [formData, setFormData] = useState({});
  const [previewUrls, setPreviewUrls] = useState({}); // Store client-side preview URLs for all files
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState(null);
  const fileInputRefs = useRef({}); // Store refs for file inputs
  const fieldRefs = useRef({}); // Store refs for field containers

  const formatDate = (dateString) => {
  const date = new Date(dateString);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${month}/${day}/${year}`;
};

  useEffect(() => {
    const fetchForm = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/forms/${id}`);
        console.log('Loaded Form Data:', JSON.stringify(response.data, null, 2));
        setForm(response.data);
        const initialData = {};
        response.data.fields.forEach(field => {
          if (field.field_type === 'checkbox') {
            initialData[field.id] = field.field_options
              ?.filter(opt => opt.is_default)
              .map(opt => opt.key) || [];
          } else if (field.field_type === 'table') {
            const tableData = {
              structure: field.field_columns,
              data: Array(field.field_rows || 1).fill().map(() =>
                field.field_columns.map(column => {
                  if (['select', 'radio'].includes(column.type)) {
                    return column.options?.find(opt => opt.is_default)?.key || '';
                  } else if (column.type === 'checkbox') {
                    return column.options
                      ?.filter(opt => opt.is_default)
                      .map(opt => opt.key) || [];
                  } else {
                    return column.default_value || '';
                  }
                })
              )
            };

            if (field.labeled_rows && field.labeled_rows.length > 0) {
              tableData.staticRows = field.labeled_rows;
            }

            initialData[field.id] = tableData;
          } else if (field.default_value) {
            initialData[field.id] = field.default_value;
          } else if (field.field_options?.find(opt => opt.is_default)) {
            initialData[field.id] = field.field_options.find(opt => opt.is_default).key;
          }
        });
        setFormData(initialData);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching form:', err);
        setError('Failed to load form');
        setLoading(false);
      }
    };
    fetchForm();
  }, [id]);

  const handleInputChange = (e, fieldId, fieldType) => {
    const { name, value, type, checked, files } = e.target;

    if (type === 'file') {
      const file = files[0];
      setFormData({ ...formData, [name]: file });
      // Generate preview URL for all files and revoke old URL
      if (file) {
        const oldUrl = previewUrls[name];
        if (oldUrl) URL.revokeObjectURL(oldUrl); // Prevent memory leaks
        const previewUrl = URL.createObjectURL(file);
        setPreviewUrls(prev => ({ ...prev, [name]: previewUrl }));
      } else {
        setPreviewUrls(prev => ({ ...prev, [name]: null }));
      }
    } else if (fieldType === 'checkbox') {
      const currentValues = formData[fieldId] || [];
      if (checked) {
        setFormData({ ...formData, [fieldId]: [...currentValues, value] });
      } else {
        setFormData({
          ...formData,
          [fieldId]: currentValues.filter(val => val !== value)
        });
      }
    } else if (fieldType === 'table') {
      const [rowIndex, colIndex] = name.split('-').map(Number);
      const tableData = formData[fieldId] || { structure: form.fields.find(f => f.id === fieldId).field_columns, data: [] };
      const updatedData = [...tableData.data];

      while (updatedData.length <= rowIndex) {
        updatedData.push([]);
      }
      updatedData[rowIndex][colIndex] = value;

      setFormData({ ...formData, [fieldId]: { ...tableData, data: updatedData } });
    } else {
      setFormData({ ...formData, [name]: value });
    }

    if (errors[fieldId]) {
      const newErrors = { ...errors };
      delete newErrors[fieldId];
      setErrors(newErrors);
    }
  };

  const handleRemoveFile = (fieldId) => {
    // Clear formData and previewUrls for the field
    setFormData(prev => ({ ...prev, [fieldId]: null }));
    if (previewUrls[fieldId]) {
      URL.revokeObjectURL(previewUrls[fieldId]);
      setPreviewUrls(prev => ({ ...prev, [fieldId]: null }));
    }
    // Clear file input
    if (fileInputRefs.current[fieldId]) {
      fileInputRefs.current[fieldId].value = null;
    }
    // Clear validation error
    if (errors[fieldId]) {
      const newErrors = { ...errors };
      delete newErrors[fieldId];
      setErrors(newErrors);
    }
  };

const validateForm = () => {
  const newErrors = {};
  form.fields.forEach(field => {
    // Standalone field validations
    if (field.field_type === 'file' && field.field_required && !formData[field.id]) {
      newErrors[field.id] = `${field.field_label} is required`;
    } else if (field.field_type === 'checkbox' && field.field_required && (!formData[field.id] || formData[field.id].length === 0)) {
      newErrors[field.id] = `At least one ${field.field_label} option must be selected`;
    } else if (field.field_type === 'date') {
      if (field.field_required && !formData[field.id]) {
        newErrors[field.id] = `${field.field_label} is required`;
      } else if (formData[field.id]) {
        const selectedDate = new Date(formData[field.id]);
        if (field.min_date) {
          const minDate = new Date(field.min_date);
          if (selectedDate < minDate) {
            newErrors[field.id] = `Value must be ${formatDate(field.min_date)} or later.`;
          }
        }
        if (field.max_date) {
          const maxDate = new Date(field.max_date);
          if (selectedDate > maxDate) {
            newErrors[field.id] = `Value must be ${formatDate(field.max_date)} or earlier.`;
          }
        }
      }
    } else if (field.field_type === 'table' && field.field_required) {
      const tableData = formData[field.id]?.data || [];
      if (tableData.length === 0 || tableData.every(row => row.every(val => !val))) {
        newErrors[field.id] = `${field.field_label} requires at least one value`;
      }
      // Validate date fields within the table
      if (Array.isArray(field.field_columns) && Array.isArray(tableData)) {
        const dateErrors = new Set();
        field.field_columns.forEach((column, colIndex) => {
          if (column.type === 'date') {
            tableData.forEach((row, rowIndex) => {
              const cellValue = row[colIndex];
              if (column.required && !cellValue) {
                dateErrors.add(`${field.field_label} is required`);
              } else if (cellValue) {
                const selectedDate = new Date(cellValue);
                if (column.min_date) {
                  const minDate = new Date(column.min_date);
                  if (selectedDate < minDate) {
                    dateErrors.add(`Value must be ${formatDate(column.min_date)} or later.`);
                  }
                }
                if (column.max_date) {
                  const maxDate = new Date(column.max_date);
                  if (selectedDate > maxDate) {
                    dateErrors.add(`Value must be ${formatDate(column.max_date)} or earlier.`);
                  }
                }
              }
            });
          }
        });
        if (dateErrors.size > 0) {
          newErrors[field.id] = Array.from(dateErrors);
        }
      }
    } else if (field.field_required && !formData[field.id] && field.field_type !== 'checkbox') {
      newErrors[field.id] = `${field.field_label} is required`;
    } else if (field.field_type === 'email' && formData[field.id]) {
      let isValid = false;
      if (field.custom_email_regex) {
        try {
          const regex = new RegExp(field.custom_email_regex);
          isValid = regex.test(formData[field.id]);
        } catch (e) {
          console.error(`Invalid regex pattern for ${field.field_label}:`, field.custom_email_regex);
          isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData[field.id]);
        }
      } else {
        isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData[field.id]);
      }
      if (!isValid) {
        newErrors[field.id] = field.custom_email_regex
          ? `Email must match the pattern: ${field.custom_email_regex}`
          : 'Invalid email format';
      }
    }
  });
  return newErrors;
};

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      // Scroll to the first field with an error
      const firstErrorId = Object.keys(validationErrors)[0];
      if (firstErrorId && fieldRefs.current[firstErrorId]) {
        fieldRefs.current[firstErrorId].scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    const formDataToSend = new FormData();
    console.log('formData before stringifying:', formData);
    const formDataJson = {};
    for (const fieldId in formData) {
      if (form.fields.find(f => f.id === parseInt(fieldId))?.field_type === 'file' && formData[fieldId]) {
        formDataToSend.append(fieldId, formData[fieldId]);
      } else {
        formDataJson[fieldId] = formData[fieldId];
      }
    }
    formDataToSend.append('responses', JSON.stringify(formDataJson));
    console.log('JSON.stringify(formDataJson):', JSON.stringify(formDataJson));

    try {
      const response = await axios.post(`${API_BASE_URL}/api/forms/${id}/responses`, formDataToSend, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      // Update formData with server-returned file paths
      const updatedFormData = { ...formData };
      if (response.data.files) {
        Object.keys(response.data.files).forEach(fieldId => {
          updatedFormData[fieldId] = response.data.files[fieldId];
          // Clear preview URL since we now have a server path
          setPreviewUrls(prev => ({ ...prev, [fieldId]: null }));
        });
      }
      setFormData(updatedFormData);
      setSuccess('Form submitted successfully!');
      setTimeout(() => navigate(`/forms/${id}/responses`), 1500);
    } catch (err) {
      console.error('Error submitting form:', err);
      setError(err.response?.data?.details || err.response?.data?.error || 'Failed to submit form');
    }
  };

  if (loading) {
    return (
      <Container sx={{ mt: { xs: 2, sm: 4 }, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error) {
    return (
      <Container sx={{ mt: { xs: 2, sm: 4 } }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: { xs: 2, sm: 4 }, px: { xs: 1, sm: 2 } }}>
      <Paper elevation={3} sx={{ p: { xs: 2, sm: 4 } }}>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'stretch', sm: 'center' }, mb: 3, gap: 2 }}>
          <Box>
            <Chip label="Live Form" color="primary" sx={{ mb: 1, fontWeight: 700 }} />
            <Typography variant="h3" gutterBottom sx={{ fontSize: { xs: '1.5rem', sm: '2rem' } }}>
              {form.title}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' }, width: { xs: '100%', sm: 'auto' } }}>
            <Button
              variant="outlined"
              startIcon={<ArrowBack />}
              onClick={() => navigate('/')}
              sx={{ width: { xs: '100%', sm: 'auto' } }}
            >
              Back to Forms
            </Button>
            <Button
              variant="outlined"
              onClick={() => navigate(`/forms/${id}/responses`)}
              sx={{ width: { xs: '100%', sm: 'auto' } }}
            >
              View Responses
            </Button>
          </Box>
        </Box>

        {success && (
          <Alert severity="success" sx={{ mb: 3 }}>
            {success}
          </Alert>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <Box sx={{ mb: 3 }}>
            {form.description && (
              <Typography variant="body1" sx={{ mb: 4, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                {form.description}
              </Typography>
            )}

            {form.fields.map(field => (
              <Box
                key={field.id}
                sx={{ mb: 3 }}
                ref={el => (fieldRefs.current[field.id] = el)} // Assign ref to field container
              >
                {field.field_type === 'text' && (
                  <FormControl component="fieldset" fullWidth>
                    <Typography variant="subtitle1" gutterBottom sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      {field.field_label}
                      {field.field_required && <span style={{ color: 'red' }}>*</span>}
                    </Typography>
                    <TextField
                      fullWidth
                      variant="outlined"
                      size="small"
                      name={String(field.id)}
                      placeholder={field.field_placeholder}
                      value={formData[field.id] || ''}
                      onChange={(e) => handleInputChange(e, field.id)}
                      error={!!errors[field.id]}
                      helperText={errors[field.id]}
                    />
                  </FormControl>
                )}

                {field.field_type === 'textarea' && (
                  <FormControl component="fieldset" fullWidth>
                    <Typography variant="subtitle1" gutterBottom sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      {field.field_label}
                      {field.field_required && <span style={{ color: 'red' }}>*</span>}
                    </Typography>
                    <TextField
                      fullWidth
                      multiline
                      rows={4}
                      variant="outlined"
                      size="small"
                      name={String(field.id)}
                      placeholder={field.field_placeholder}
                      value={formData[field.id] || ''}
                      onChange={(e) => handleInputChange(e, field.id)}
                      error={!!errors[field.id]}
                      helperText={errors[field.id]}
                    />
                  </FormControl>
                )}

                {field.field_type === 'number' && (
                  <FormControl component="fieldset" fullWidth>
                    <Typography variant="subtitle1" gutterBottom sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      {field.field_label}
                      {field.field_required && <span style={{ color: 'red' }}>*</span>}
                    </Typography>
                    <TextField
                      fullWidth
                      type="number"
                      variant="outlined"
                      size="small"
                      name={String(field.id)}
                      placeholder={field.field_placeholder}
                      value={formData[field.id] || ''}
                      onChange={(e) => handleInputChange(e, field.id)}
                      inputProps={{ min: field.min, max: field.max }}
                      error={!!errors[field.id]}
                      helperText={errors[field.id]}
                    />
                  </FormControl>
                )}

                {field.field_type === 'tel' && (
                  <FormControl component="fieldset" fullWidth>
                    <Typography variant="subtitle1" gutterBottom sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      {field.field_label}
                      {field.field_required && <span style={{ color: 'red' }}>*</span>}
                    </Typography>
                    <TextField
                      fullWidth
                      type="tel"
                      variant="outlined"
                      size="small"
                      name={String(field.id)}
                      placeholder={field.field_placeholder}
                      value={formData[field.id] || ''}
                      onChange={(e) => handleInputChange(e, field.id)}
                      error={!!errors[field.id]}
                      helperText={errors[field.id]}
                    />
                  </FormControl>
                )}

                {field.field_type === 'email' && (
                  <FormControl component="fieldset" fullWidth>
                    <Typography variant="subtitle1" gutterBottom sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      {field.field_label}
                      {field.field_required && <span style={{ color: 'red' }}>*</span>}
                    </Typography>
                    <TextField
                      fullWidth
                      type="email"
                      variant="outlined"
                      size="small"
                      name={String(field.id)}
                      placeholder={field.field_placeholder}
                      value={formData[field.id] || ''}
                      onChange={(e) => handleInputChange(e, field.id)}
                      error={!!errors[field.id]}
                      helperText={errors[field.id]}
                    />
                  </FormControl>
                )}

                {field.field_type === 'date' && (
                  <FormControl component="fieldset" fullWidth>
                    <Typography variant="subtitle1" gutterBottom sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      {field.field_label}
                      {field.field_required && <span style={{ color: 'red' }}>*</span>}
                    </Typography>
                    <TextField
                      fullWidth
                      type="date"
                      variant="outlined"
                      size="small"
                      name={String(field.id)}
                      value={formData[field.id] || ''}
                      onChange={(e) => handleInputChange(e, field.id)}
                      InputLabelProps={{ shrink: true }}
                      inputProps={{
                        min: field.min_date || undefined,
                        max: field.max_date || undefined
                      }}
                      error={!!errors[field.id]}
                      helperText={errors[field.id]}
                    />
                  </FormControl>
                )}

                {field.field_type === 'select' && (
                  <FormControl component="fieldset" fullWidth error={!!errors[field.id]}>
                    <Typography variant="subtitle1" gutterBottom sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      {field.field_label}
                      {field.field_required && <span style={{ color: 'red' }}>*</span>}
                    </Typography>
                    <Select
                      name={String(field.id)}
                      value={formData[field.id] || ''}
                      onChange={(e) => handleInputChange(e, field.id)}
                      size="small"
                      fullWidth
                    >
                      {Array.isArray(field.field_options) && field.field_options.length > 0 ? (
                        field.field_options.map((option, index) => (
                          <MenuItem key={option.key || index} value={option.key}>
                            {option.label || 'Unnamed Option'}
                          </MenuItem>
                        ))
                      ) : (
                        <MenuItem disabled>No options available</MenuItem>
                      )}
                    </Select>
                    {errors[field.id] && <Typography color="error">{errors[field.id]}</Typography>}
                  </FormControl>
                )}

                {field.field_type === 'checkbox' && (
                  <FormControl component="fieldset" error={!!errors[field.id]}>
                    <Typography variant="subtitle1" gutterBottom sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      {field.field_label}
                      {field.field_required && <span style={{ color: 'red' }}>*</span>}
                    </Typography>
                    {Array.isArray(field.field_options) && field.field_options.length > 0 ? (
                      field.field_options.map((option, index) => (
                        <FormControlLabel
                          key={option.key || index}
                          control={
                            <Checkbox
                              size="small"
                              name={String(field.id)}
                              value={option.key}
                              checked={formData[field.id]?.includes(option.key) || false}
                              onChange={(e) => handleInputChange(e, field.id, 'checkbox')}
                            />
                          }
                          label={option.label || 'Unnamed Option'}
                        />
                      ))
                    ) : (
                      <Typography variant="caption" color="error">
                        No options available
                      </Typography>
                    )}
                    {errors[field.id] && <Typography color="error">{errors[field.id]}</Typography>}
                  </FormControl>
                )}

                {field.field_type === 'radio' && (
                  <FormControl component="fieldset" error={!!errors[field.id]}>
                    <Typography variant="subtitle1" gutterBottom sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      {field.field_label}
                      {field.field_required && <span style={{ color: 'red' }}>*</span>}
                    </Typography>
                    <RadioGroup
                      name={String(field.id)}
                      value={formData[field.id] || ''}
                      onChange={(e) => handleInputChange(e, field.id)}
                    >
                      {Array.isArray(field.field_options) && field.field_options.length > 0 ? (
                        field.field_options.map((option, index) => (
                          <FormControlLabel
                            key={option.key || index}
                            value={option.key}
                            control={<Radio size="small" />}
                            label={option.label || 'Unnamed Option'}
                          />
                        ))
                      ) : (
                        <Typography variant="caption" color="error">
                          No options available
                        </Typography>
                      )}
                    </RadioGroup>
                    {errors[field.id] && <Typography color="error">{errors[field.id]}</Typography>}
                  </FormControl>
                )}

                {field.field_type === 'file' && (
                  <FormControl component="fieldset" fullWidth>
                    <Typography variant="subtitle1" gutterBottom sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      {field.field_label}
                      {field.field_required && <span style={{ color: 'red' }}>*</span>}
                    </Typography>
                    <TextField
                      fullWidth
                      type="file"
                      variant="outlined"
                      size="small"
                      name={String(field.id)}
                      onChange={(e) => handleInputChange(e, field.id)}
                      error={!!errors[field.id]}
                      helperText={errors[field.id]}
                      InputLabelProps={{ shrink: true }}
                      inputRef={el => (fileInputRefs.current[field.id] = el)}
                    />
                    {formData[field.id] && (
                      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: 'center', gap: 2, mt: 1 }}>
                        {typeof formData[field.id] === 'string' ? (
                          <>
                            <Typography variant="body2" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                              {/* File: {formData[field.id]} */}
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                              <Button
                                variant="outlined"
                                size="small"
                                startIcon={<Visibility />}
                                        href={`${API_BASE_URL}/uploads/${formData[field.id]}?preview=true`}
                                target="_blank"
                                sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                              >
                                Preview
                              </Button>
                              <Button
                                variant="outlined"
                                size="small"
                                startIcon={<Delete />}
                                onClick={() => handleRemoveFile(field.id)}
                                sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                              >
                                Remove
                              </Button>
                            </Box>
                          </>
                        ) : (
                          <>
                            <Typography variant="body2" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                              {/* File: {formData[field.id].name} (Temporary, submit form to save) */}
                            </Typography>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                              {previewUrls[field.id] && (
                                <>
                                  {['jpg', 'jpeg', 'png', 'gif'].includes(formData[field.id].name.split('.').pop().toLowerCase()) ? (
                                    <>
                                      <img
                                        src={previewUrls[field.id]}
                                        alt="Preview"
                                        style={{ maxWidth: '100%', maxHeight: 200 }}
                                      />
                                      <Button
                                        variant="outlined"
                                        size="small"
                                        style={{ color: 'red', borderColor: 'red' }}
                                        startIcon={<Delete />}
                                        onClick={() => handleRemoveFile(field.id)}
                                        sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' }, mt: 1 }}
                                      >
                                        Remove
                                      </Button>
                                    </>
                                  ) : (
                                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                                      <Button
                                        variant="outlined"
                                        size="small"
                                        startIcon={<Visibility />}
                                        href={previewUrls[field.id]}
                                        target="_blank"
                                        sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                                      >
                                        Preview
                                      </Button>
                                      <Button
                                        variant="outlined"
                                        size="small"
                                        style={{ color: 'red', borderColor: 'red' }}
                                        startIcon={<Delete />}
                                        onClick={() => handleRemoveFile(field.id)}
                                        sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                                      >
                                        Remove
                                      </Button>
                                    </Box>
                                  )}
                                </>
                              )}
                            </Box>
                          </>
                        )}
                      </Box>
                    )}
                  </FormControl>
                )}

                {field.field_type === 'section' && (
                  <FormControl component="fieldset" fullWidth>
                    <Typography variant="h5" sx={{
                      backgroundColor: '#f5f5f5',
                      padding: { xs: 1, sm: 2 },
                      borderRadius: 1,
                      borderLeft: '4px solid #3f51b5',
                      mt: 4,
                      mb: 2,
                      fontSize: { xs: '1rem', sm: '1.25rem' }
                    }}>
                      {field.field_label}
                    </Typography>
                  </FormControl>
                )}

                {field.field_type === 'table' && (
                  <TableContainer component="Paper" sx={{ overflowX: 'auto', mt: 2 }}>
                    <Table sx={{ minWidth: { xs: 'auto', sm: 650 } }}>
                      <TableHead>
                        <TableRow>
                          {field.labeled_rows?.length > 0 && (
                            <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                              Row Label
                            </TableCell>
                          )}
                          {Array.isArray(field.field_columns) && field.field_columns.map((column, colIndex) => (
                            <TableCell key={colIndex} sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                              {column.label || 'Unnamed Column'}
                              {column.required && <span style={{ color: 'red' }}>*</span>}
                            </TableCell>
                          ))}
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {Array.isArray(field.labeled_rows) && field.labeled_rows.length > 0 ? (
                          field.labeled_rows.map((row, rowIndex) => (
                            <TableRow key={rowIndex}>
                              <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                                {row.label || `Row ${rowIndex + 1}`}
                                {row.isFixed && (
                                  <Typography variant="caption" display="block" color="textSecondary">
                                    (Static)
                                  </Typography>
                                )}
                              </TableCell>
                              {Array.isArray(field.field_columns) && field.field_columns.map((column, colIndex) => {
                                const cellValue = row.values?.[colIndex];
                                if (row.isFixed && cellValue !== undefined && cellValue !== '') {
                                  return (
                                    <TableCell key={colIndex} sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                                      {cellValue}
                                    </TableCell>
                                  );
                                }
                                return (
                                  <TableCell key={colIndex}>
                                    {column.type === 'text' && (
                                      <TextField
                                        fullWidth
                                        size="small"
                                        name={`${rowIndex}-${colIndex}`}
                                        value={formData[field.id]?.data?.[rowIndex]?.[colIndex] || ''}
                                        onChange={(e) => handleInputChange(e, field.id, 'table')}
                                      />
                                    )}
                                    {column.type === 'number' && (
                                      <TextField
                                        fullWidth
                                        type="number"
                                        size="small"
                                        name={`${rowIndex}-${colIndex}`}
                                        value={formData[field.id]?.data?.[rowIndex]?.[colIndex] || ''}
                                        onChange={(e) => handleInputChange(e, field.id, 'table')}
                                        inputProps={{ min: column.min, max: column.max }}
                                      />
                                    )}
                                    {column.type === 'date' && (
                                      <TextField
                                        fullWidth
                                        type="date"
                                        size="small"
                                        name={`${rowIndex}-${colIndex}`}
                                        value={formData[field.id]?.data?.[rowIndex]?.[colIndex] || ''}
                                        onChange={(e) => handleInputChange(e, field.id, 'table')}
                                        InputLabelProps={{ shrink: true }}
                                        inputProps={{ min: column.min_date, max: column.max_date }}
                                      />
                                    )}
                                    {column.type === 'select' && (
                                      <FormControl fullWidth size="small">
                                        <Select
                                          name={`${rowIndex}-${colIndex}`}
                                          value={formData[field.id]?.data?.[rowIndex]?.[colIndex] || ''}
                                          onChange={(e) => handleInputChange(e, field.id, 'table')}
                                        >
                                          {Array.isArray(column.options) && column.options.length > 0 ? (
                                            column.options.map((option, index) => (
                                              <MenuItem key={option.key || index} value={option.key}>
                                                {option.label || 'Unnamed Option'}
                                              </MenuItem>
                                            ))
                                          ) : (
                                            <MenuItem disabled>No options available</MenuItem>
                                          )}
                                        </Select>
                                      </FormControl>
                                    )}
                                    {column.type === 'checkbox' && (
                                      <FormControl component="fieldset">
                                        {Array.isArray(column.options) && column.options.length > 0 ? (
                                          column.options.map((option, index) => (
                                            <FormControlLabel
                                              key={option.key || index}
                                              control={
                                                <Checkbox
                                                  size="small"
                                                  name={`${rowIndex}-${colIndex}`}
                                                  value={option.key}
                                                  checked={formData[field.id]?.data?.[rowIndex]?.[colIndex]?.includes(option.key) || false}
                                                  onChange={(e) => handleInputChange(e, field.id, 'table')}
                                                />
                                              }
                                              label={option.label || 'Unnamed Option'}
                                            />
                                          ))
                                        ) : (
                                          <Typography variant="caption" color="error">
                                            No options available
                                          </Typography>
                                        )}
                                      </FormControl>
                                    )}
                                    {column.type === 'radio' && (
                                      <FormControl component="fieldset">
                                        <RadioGroup
                                          name={`${rowIndex}-${colIndex}`}
                                          value={formData[field.id]?.data?.[rowIndex]?.[colIndex] || ''}
                                          onChange={(e) => handleInputChange(e, field.id, 'table')}
                                        >
                                          {Array.isArray(column.options) && column.options.length > 0 ? (
                                            column.options.map((option, index) => (
                                              <FormControlLabel
                                                key={option.key || index}
                                                value={option.key}
                                                control={<Radio size="small" />}
                                                label={option.label || 'Unnamed Option'}
                                              />
                                            ))
                                          ) : (
                                            <Typography variant="caption" color="error">
                                              No options available
                                            </Typography>
                                          )}
                                        </RadioGroup>
                                      </FormControl>
                                    )}
                                  </TableCell>
                                );
                              })}
                            </TableRow>
                          ))
                        ) : (
                          Array(field.field_rows || 1).fill().map((_, rowIndex) => (
                            <TableRow key={`empty-${rowIndex}`}>
                              <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                                Row {rowIndex + 1}
                              </TableCell>
                              {Array.isArray(field.field_columns) && field.field_columns.map((column, colIndex) => (
                                <TableCell key={colIndex}>
                                  {column.type === 'text' && (
                                    <TextField
                                      fullWidth
                                      size="small"
                                      name={`${rowIndex}-${colIndex}`}
                                      value={formData[field.id]?.data?.[rowIndex]?.[colIndex] || ''}
                                      onChange={(e) => handleInputChange(e, field.id, 'table')}
                                    />
                                  )}
                                  {column.type === 'number' && (
                                    <TextField
                                      fullWidth
                                      type="number"
                                      size="small"
                                      name={`${rowIndex}-${colIndex}`}
                                      value={formData[field.id]?.data?.[rowIndex]?.[colIndex] || ''}
                                      onChange={(e) => handleInputChange(e, field.id, 'table')}
                                      inputProps={{ min: column.min, max: column.max }}
                                    />
                                  )}
                                  {column.type === 'date' && (
                                    <TextField
                                      fullWidth
                                      type="date"
                                      size="small"
                                      name={`${rowIndex}-${colIndex}`}
                                      value={formData[field.id]?.data?.[rowIndex]?.[colIndex] || ''}
                                      onChange={(e) => handleInputChange(e, field.id, 'table')}
                                      InputLabelProps={{ shrink: true }}
                                      inputProps={{ min: column.min_date, max: column.max_date }}
                                    />
                                  )}
                                  {column.type === 'select' && (
                                    <FormControl fullWidth size="small">
                                      <Select
                                        name={`${rowIndex}-${colIndex}`}
                                        value={formData[field.id]?.data?.[rowIndex]?.[colIndex] || ''}
                                        onChange={(e) => handleInputChange(e, field.id, 'table')}
                                      >
                                        {Array.isArray(column.options) && column.options.length > 0 ? (
                                          column.options.map((option, index) => (
                                            <MenuItem key={option.key || index} value={option.key}>
                                              {option.label || 'Unnamed Option'}
                                            </MenuItem>
                                          ))
                                        ) : (
                                          <MenuItem disabled>No options available</MenuItem>
                                        )}
                                      </Select>
                                    </FormControl>
                                  )}
                                  {column.type === 'checkbox' && (
                                    <FormControl component="fieldset">
                                      {Array.isArray(column.options) && column.options.length > 0 ? (
                                        column.options.map((option, index) => (
                                          <FormControlLabel
                                            key={option.key || index}
                                            control={
                                              <Checkbox
                                                size="small"
                                                name={`${rowIndex}-${colIndex}`}
                                                value={option.key}
                                                checked={formData[field.id]?.data?.[rowIndex]?.[colIndex]?.includes(option.key) || false}
                                                onChange={(e) => handleInputChange(e, field.id, 'table')}
                                              />
                                            }
                                            label={option.label || 'Unnamed Option'}
                                          />
                                        ))
                                      ) : (
                                        <Typography variant="caption" color="error">
                                          No options available
                                        </Typography>
                                      )}
                                    </FormControl>
                                  )}
                                  {column.type === 'radio' && (
                                    <FormControl component="fieldset">
                                      <RadioGroup
                                        name={`${rowIndex}-${colIndex}`}
                                        value={formData[field.id]?.data?.[rowIndex]?.[colIndex] || ''}
                                        onChange={(e) => handleInputChange(e, field.id, 'table')}
                                      >
                                        {Array.isArray(column.options) && column.options.length > 0 ? (
                                          column.options.map((option, index) => (
                                            <FormControlLabel
                                              key={option.key || index}
                                              value={option.key}
                                              control={<Radio size="small" />}
                                              label={option.label || 'Unnamed Option'}
                                            />
                                          ))
                                        ) : (
                                          <Typography variant="caption" color="error">
                                            No options available
                                          </Typography>
                                        )}
                                      </RadioGroup>
                                    </FormControl>
                                  )}
                                </TableCell>
                              ))}
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                    {errors[field.id] && (
  <Box sx={{ mt: 1 }}>
    {Array.isArray(errors[field.id]) ? (
      errors[field.id].map((error, index) => (
        <Typography key={index} color="error" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
          {error}
        </Typography>
      ))
    ) : (
      <Typography color="error" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
        {errors[field.id]}
      </Typography>
    )}
  </Box>
)}
                  </TableContainer>
                )}
              </Box>
            ))}
          </Box>
          <Button
            type="submit"
            variant="contained"
            size="large"
            fullWidth
            sx={{ mt: 2 }}
          >
            Submit Form
          </Button>
        </form>
      </Paper>
    </Container>
  );
};

export default FormView;
