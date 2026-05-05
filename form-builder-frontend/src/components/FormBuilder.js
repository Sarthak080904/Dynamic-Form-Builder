import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container, TextField, Button, Typography, Paper,
  Select, MenuItem, InputLabel, FormControl, FormControlLabel,
  Checkbox, IconButton, Stack, Alert, Box, Dialog, DialogTitle,
  DialogContent, DialogActions, RadioGroup, Radio,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  CircularProgress
} from '@mui/material';
import { Add, Delete, Visibility, DragHandle, ArrowBack } from '@mui/icons-material';
import { DndContext, closestCenter, useSensor, useSensors, PointerSensor } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import API_BASE_URL from '../config/api';

const SortableField = ({ field, index, handleFieldChange, handleDeleteField, handleAddRow, handleRowLabelChange, handleRowFixedToggle, handleRowDelete, handleFixedRowValueChange, handleColumnChange, handleAddColumn, handleDeleteColumn, handleOptionChange, handleOptionDelete, handleAddOption }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: `field-${index}` });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <Paper
      elevation={2}
      sx={{ p: { xs: 1, sm: 2 }, mb: 2 }}
      ref={setNodeRef}
      style={style}
      {...attributes}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <Box {...listeners}>
          <DragHandle />
        </Box>
        <Typography variant="subtitle1" sx={{ flexGrow: 1, ml: 2, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
          Field {index + 1}
        </Typography>
      </Box>
      <Stack spacing={2}>
        <TextField
          fullWidth
          label="Field Key"
          name="field_key"
          value={field.field_key || ''}
          onChange={(e) => handleFieldChange(index, e)}
          required
          size="small"
          helperText="Unique identifier for this field"
        />
        <FormControl fullWidth>
          <InputLabel>Field Type</InputLabel>
          <Select
            name="field_type"
            value={field.field_type}
            onChange={(e) => handleFieldChange(index, e)}
            label="Field Type"
            size="small"
          >
            <MenuItem value="text">Text</MenuItem>
            <MenuItem value="textarea">Text Area</MenuItem>
            <MenuItem value="number">Number</MenuItem>
            <MenuItem value="select">Dropdown</MenuItem>
            <MenuItem value="checkbox">Checkbox</MenuItem>
            <MenuItem value="radio">Radio Buttons</MenuItem>
            <MenuItem value="email">Email</MenuItem>
            <MenuItem value="date">Date</MenuItem>
            <MenuItem value="tel">Telephone</MenuItem>
            <MenuItem value="file">File Upload</MenuItem>
            <MenuItem value="table">Table</MenuItem>
            <MenuItem value="section">Section</MenuItem>
          </Select>
        </FormControl>

        <TextField
          fullWidth
          label="Field Label"
          name="field_label"
          value={field.field_label}
          onChange={(e) => handleFieldChange(index, e)}
          required
          size="small"
        />

        {field.field_type !== 'section' && field.field_type !== 'table' && (
          <TextField
            fullWidth
            label="Placeholder"
            name="field_placeholder"
            value={field.field_placeholder || ''}
            onChange={(e) => handleFieldChange(index, e)}
            size="small"
          />
        )}

        {(field.field_type === 'text' || field.field_type === 'textarea' || field.field_type === 'email' || field.field_type === 'tel') && (
          <TextField
            fullWidth
            label="Default Value"
            name="default_value"
            value={field.default_value || ''}
            onChange={(e) => handleFieldChange(index, e)}
            size="small"
          />
        )}

        {field.field_type === 'email' && (
          <TextField
            fullWidth
            label="Custom Email Regex"
            name="custom_email_regex"
            value={field.custom_email_regex || ''}
            onChange={(e) => handleFieldChange(index, e)}
            size="small"
            helperText="e.g., ^[a-zA-Z0-9._%+-]+@xd\.com$ for emails ending in @xd.com"
          />
        )}

       
{field.field_type === 'number' && (
  <>
    <TextField
      fullWidth
      type="number"
      label="Minimum Value"
      name="min"
      value={field.min || ''}
      onChange={(e) => handleFieldChange(index, e)}
      size="small"
      error={field.min !== '' && field.max !== '' && parseFloat(field.min) > parseFloat(field.max)}
      helperText={field.min !== '' && field.max !== '' && parseFloat(field.min) > parseFloat(field.max) ? 
        "Minimum value cannot be greater than maximum" : ""}
    />
    <TextField
      fullWidth
      type="number"
      label="Maximum Value"
      name="max"
      value={field.max || ''}
      onChange={(e) => handleFieldChange(index, e)}
      size="small"
      error={field.min !== '' && field.max !== '' && parseFloat(field.min) > parseFloat(field.max)}
    />
    <TextField
      fullWidth
      label="Default Value"
      name="default_value"
      type="number"
      value={field.default_value || ''}
      onChange={(e) => handleFieldChange(index, e)}
      size="small"
      error={
        (field.min !== '' && parseFloat(field.default_value) < parseFloat(field.min)) ||
        (field.max !== '' && parseFloat(field.default_value) > parseFloat(field.max))
      }
      helperText={
        (field.min !== '' && parseFloat(field.default_value) < parseFloat(field.min)) ? 
          "Default value cannot be less than minimum" :
        (field.max !== '' && parseFloat(field.default_value) > parseFloat(field.max)) ?
          "Default value cannot be greater than maximum" : ""
      }
    />
  </>
)}

        {field.field_type === 'date' && (
          <>
            <TextField
              fullWidth
              type="date"
              label="Minimum Date"
              name="min_date"
              value={field.min_date || ''}
              onChange={(e) => handleFieldChange(index, e)}
              InputLabelProps={{ shrink: true }}
              size="small"
            />
            <TextField
              fullWidth
              type="date"
              label="Maximum Date"
              name="max_date"
              value={field.max_date || ''}
              onChange={(e) => handleFieldChange(index, e)}
              InputLabelProps={{ shrink: true }}
              size="small"
            />
            <TextField
              fullWidth
              type="date"
              label="Default Value"
              name="default_value"
              value={field.default_value || ''}
              onChange={(e) => handleFieldChange(index, e)}
              InputLabelProps={{ shrink: true }}
              size="small"
              inputProps={{
                min: field.min_date || undefined,
                max: field.max_date || undefined
              }}
            />
          </>
        )}

        {(field.field_type === 'select' || field.field_type === 'checkbox' || field.field_type === 'radio') && (
          <>
            <Typography variant="subtitle2" gutterBottom>
              Options
            </Typography>
            {field.field_options?.map((option, optIndex) => (
              <Paper key={optIndex} elevation={1} sx={{ p: { xs: 1, sm: 2 }, mb: 1 }}>
                <Stack spacing={2}>
                  <TextField
                    fullWidth
                    label="Option Key"
                    value={option.key || ''}
                    onChange={(e) => handleOptionChange(index, optIndex, 'key', e.target.value)}
                    required
                    size="small"
                    helperText="Unique identifier for this option"
                  />
                  <TextField
                    fullWidth
                    label="Option Label"
                    value={option.label || ''}
                    onChange={(e) => handleOptionChange(index, optIndex, 'label', e.target.value)}
                    required
                    size="small"
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={option.is_default || false}
                        onChange={(e) => handleOptionChange(index, optIndex, 'is_default', e.target.checked)}
                      />
                    }
                    label="Default Option"
                  />
                  <IconButton onClick={() => handleOptionDelete(index, optIndex)}>
                    <Delete color="error" />
                  </IconButton>
                </Stack>
              </Paper>
            ))}
            <Button
              variant="outlined"
              startIcon={<Add />}
              onClick={() => handleAddOption(index)}
              sx={{ mt: 1 }}
            >
              Add Option
            </Button>
          </>
        )}

        {field.field_type === 'section' && (
          <Typography variant="h6" sx={{
            backgroundColor: '#f5f5f5',
            padding: { xs: 1, sm: 2 },
            borderRadius: 1,
            borderLeft: '4px solid #3f51b5',
            mt: 2,
            mb: 2,
            fontSize: { xs: '1rem', sm: '1.25rem' }
          }}>
            {field.field_label || 'Section Preview'}
          </Typography>
        )}

        {field.field_type === 'table' && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Table Columns
            </Typography>
            {field.field_columns?.map((column, colIndex) => (
              <Paper key={colIndex} elevation={1} sx={{ p: { xs: 1, sm: 2 }, mb: 1 }}>
                <Stack spacing={2}>
                  <TextField
                    fullWidth
                    label="Column Key"
                    value={column.key || ''}
                    onChange={(e) => handleColumnChange(index, colIndex, 'key', e.target.value)}
                    required
                    size="small"
                    helperText="Unique identifier for this column"
                  />
                  <TextField
                    fullWidth
                    label="Column Label"
                    value={column.label || ''}
                    onChange={(e) => handleColumnChange(index, colIndex, 'label', e.target.value)}
                    required
                    size="small"
                  />
                  <FormControl fullWidth>
                    <InputLabel>Column Type</InputLabel>
                    <Select
                      value={column.type || 'text'}
                      onChange={(e) => handleColumnChange(index, colIndex, 'type', e.target.value)}
                      label="Column Type"
                      size="small"
                    >
                      <MenuItem value="text">Text</MenuItem>
                      <MenuItem value="number">Number</MenuItem>
                      <MenuItem value="date">Date</MenuItem>
                      <MenuItem value="select">Dropdown</MenuItem>
                      <MenuItem value="checkbox">Checkbox</MenuItem>
                      <MenuItem value="radio">Radio</MenuItem>
                    </Select>
                  </FormControl>
                  {(column.type === 'text' || column.type === 'number' || column.type === 'date') && (
                    <>
                      <TextField
                        fullWidth
                        label="Default Value"
                        value={column.default_value || ''}
                        onChange={(e) => handleColumnChange(index, colIndex, 'default_value', e.target.value)}
                        size="small"
                        type={column.type === 'number' ? 'number' : column.type === 'date' ? 'date' : 'text'}
                        InputLabelProps={column.type === 'date' ? { shrink: true } : {}}
                      />
                     // In the table column section for number type
{column.type === 'number' && (
  <>
    <TextField
      fullWidth
      type="number"
      label="Minimum Value"
      value={column.min || ''}
      onChange={(e) => handleColumnChange(index, colIndex, 'min', e.target.value)}
      size="small"
      error={column.min !== '' && column.max !== '' && parseFloat(column.min) > parseFloat(column.max)}
      helperText={column.min !== '' && column.max !== '' && parseFloat(column.min) > parseFloat(column.max) ? 
        "Minimum value cannot be greater than maximum" : ""}
    />
    <TextField
      fullWidth
      type="number"
      label="Maximum Value"
      value={column.max || ''}
      onChange={(e) => handleColumnChange(index, colIndex, 'max', e.target.value)}
      size="small"
      error={column.min !== '' && column.max !== '' && parseFloat(column.min) > parseFloat(column.max)}
    />
    <TextField
      fullWidth
      label="Default Value"
      value={column.default_value || ''}
      onChange={(e) => handleColumnChange(index, colIndex, 'default_value', e.target.value)}
      type="number"
      size="small"
      error={
        (column.min !== '' && parseFloat(column.default_value) < parseFloat(column.min)) ||
        (column.max !== '' && parseFloat(column.default_value) > parseFloat(column.max))
      }
      helperText={
        (column.min !== '' && parseFloat(column.default_value) < parseFloat(column.min)) ? 
          "Default value cannot be less than minimum" :
        (column.max !== '' && parseFloat(column.default_value) > parseFloat(column.max)) ?
          "Default value cannot be greater than maximum" : ""
      }
    />
  </>
)}
                      {column.type === 'date' && (
                        <>
                          <TextField
                            fullWidth
                            type="date"
                            label="Minimum Date"
                            value={column.min_date || ''}
                            onChange={(e) => handleColumnChange(index, colIndex, 'min_date', e.target.value)}
                            InputLabelProps={{ shrink: true }}
                            size="small"
                          />
                          <TextField
                            fullWidth
                            type="date"
                            label="Maximum Date"
                            value={column.max_date || ''}
                            onChange={(e) => handleColumnChange(index, colIndex, 'max_date', e.target.value)}
                            InputLabelProps={{ shrink: true }}
                            size="small"
                          />
                        </>
                      )}
                    </>
                  )}
                  {(column.type === 'select' || column.type === 'checkbox' || column.type === 'radio') && (
                    <>
                      {column.options?.map((option, optIndex) => (
                        <Paper key={optIndex} elevation={1} sx={{ p: { xs: 1, sm: 2 }, mb: 1 }}>
                          <Stack spacing={2}>
                            <TextField
                              fullWidth
                              label="Option Key"
                              value={option.key || ''}
                              onChange={(e) => handleColumnChange(index, colIndex, 'options', column.options.map((opt, i) => i === optIndex ? { ...opt, key: e.target.value } : opt))}
                              required
                              size="small"
                              helperText="Unique identifier for this option"
                            />
                            <TextField
                              fullWidth
                              label="Option Label"
                              value={option.label || ''}
                              onChange={(e) => handleColumnChange(index, colIndex, 'options', column.options.map((opt, i) => i === optIndex ? { ...opt, label: e.target.value } : opt))}
                              required
                              size="small"
                            />
                            <FormControlLabel
                              control={
                                <Checkbox
                                  checked={option.is_default || false}
                                  onChange={(e) => handleColumnChange(index, colIndex, 'options', column.options.map((opt, i) => i === optIndex ? { ...opt, is_default: e.target.checked } : opt))}
                                />
                              }
                              label="Default Option"
                            />
                            <IconButton onClick={() => {
                              const updatedOptions = column.options.filter((_, i) => i !== optIndex);
                              handleColumnChange(index, colIndex, 'options', updatedOptions);
                            }}>
                              <Delete color="error" />
                            </IconButton>
                          </Stack>
                        </Paper>
                      ))}
                      <Button
                        variant="outlined"
                        startIcon={<Add />}
                        onClick={() => {
                          const updatedOptions = [...(column.options || []), { key: '', label: '', is_default: false }];
                          handleColumnChange(index, colIndex, 'options', updatedOptions);
                        }}
                        sx={{ mt: 1 }}
                      >
                        Add Option
                      </Button>
                    </>
                  )}
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={column.required || false}
                        onChange={(e) => handleColumnChange(index, colIndex, 'required', e.target.checked)}
                      />
                    }
                    label="Required"
                  />
                  <IconButton onClick={() => handleDeleteColumn(index, colIndex)}>
                    <Delete color="error" />
                  </IconButton>
                </Stack>
              </Paper>
            ))}
            <Button
              variant="outlined"
              startIcon={<Add />}
              onClick={() => handleAddColumn(index)}
              sx={{ mt: 1, mb: 2 }}
            >
              Add Column
            </Button>

            <Typography variant="subtitle2" gutterBottom>
              Rows
            </Typography>
            {field.labeled_rows?.map((row, rowIndex) => (
              <Paper key={rowIndex} elevation={1} sx={{ p: { xs: 1, sm: 2 }, mb: 1 }}>
                <Stack spacing={2}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
                    <TextField
                      label={`Row ${rowIndex + 1} Label`}
                      value={row.label}
                      onChange={(e) => handleRowLabelChange(index, rowIndex, e.target.value)}
                      sx={{ flexGrow: 1 }}
                      size="small"
                    />
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={row.isFixed || false}
                          onChange={() => handleRowFixedToggle(index, rowIndex)}
                        />
                      }
                      label="Fixed Row"
                    />
                    <IconButton onClick={() => handleRowDelete(index, rowIndex)}>
                      <Delete color="error" />
                    </IconButton>
                  </Box>

                  {row.isFixed && (
                    <Stack spacing={2}>
                      {field.field_columns?.map((column, colIndex) => (
                        <TextField
                          key={colIndex}
                          label={`Value for ${column.label}`}
                          value={row.values?.[colIndex] || ''}
                          onChange={(e) => handleFixedRowValueChange(index, rowIndex, colIndex, e.target.value)}
                          fullWidth
                          size="small"
                        />
                      ))}
                    </Stack>
                  )}
                </Stack>
              </Paper>
            ))}

            <Button
              variant="outlined"
              startIcon={<Add />}
              onClick={() => handleAddRow(index)}
              sx={{ mt: 1 }}
            >
              Add Row
            </Button>
          </Box>
        )}

        {field.field_type !== 'section' && (
          <FormControlLabel
            control={
              <Checkbox
                name="field_required"
                checked={field.field_required || false}
                onChange={(e) => handleFieldChange(index, e)}
              />
            }
            label="Required"
          />
        )}

        <IconButton onClick={() => handleDeleteField(index)}>
          <Delete color="error" />
        </IconButton>
      </Stack>
    </Paper>
  );
};

const FormBuilder = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    description: '',
    fields: []
  });
  const [loading, setLoading] = useState(true);
  const [isEditMode, setIsEditMode] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [selectedType, setSelectedType] = useState('text');
  const [previewOpen, setPreviewOpen] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  useEffect(() => {
    if (id) {
      setIsEditMode(true);
      loadExistingForm(id);
    } else {
      setLoading(false);
    }
  }, [id]);

  const loadExistingForm = async (formId) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/forms/${formId}`);
      const sortedFields = response.data.fields.sort((a, b) => a.field_order - b.field_order);
      setForm({ ...response.data, fields: sortedFields });
      setLoading(false);
    } catch (error) {
      console.error('Error loading form:', error);
      setError('Failed to load form');
      setLoading(false);
    }
  };

  const handleFormChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFieldChange = (index, e) => {
    const updatedFields = [...form.fields];
    updatedFields[index] = {
      ...updatedFields[index],
      [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value
    };
    setForm({ ...form, fields: updatedFields });
  };

  const handleOptionChange = (fieldIndex, optionIndex, property, value) => {
    const updatedFields = [...form.fields];
    const field = updatedFields[fieldIndex];
    const updatedOptions = [...field.field_options];
    updatedOptions[optionIndex] = { ...updatedOptions[optionIndex], [property]: value };
    if (property === 'is_default' && value && (field.field_type === 'radio' || field.field_type === 'select')) {
      updatedOptions.forEach((opt, i) => {
        if (i !== optionIndex) opt.is_default = false;
      });
    }
    field.field_options = updatedOptions;
    setForm({ ...form, fields: updatedFields });
  };

  const handleAddOption = (fieldIndex) => {
    const updatedFields = [...form.fields];
    const field = updatedFields[fieldIndex];
    if (!field.field_options) field.field_options = [];
    field.field_options.push({ key: '', label: '', is_default: false });
    setForm({ ...form, fields: updatedFields });
  };

  const handleOptionDelete = (fieldIndex, optionIndex) => {
    const updatedFields = [...form.fields];
    const field = updatedFields[fieldIndex];
    field.field_options = field.field_options.filter((_, i) => i !== optionIndex);
    setForm({ ...form, fields: updatedFields });
  };

  const handleDeleteField = (index) => {
    const updatedFields = [...form.fields];
    updatedFields.splice(index, 1);
    setForm({ ...form, fields: updatedFields });
  };

const validateForm = () => {
  if (!form.title) return 'Form title is required';
  const fieldKeys = form.fields.map(f => f.field_key).filter(k => k);
  if (new Set(fieldKeys).size !== fieldKeys.length) return 'Field keys must be unique';
  
  for (const field of form.fields) {
    if (!field.field_label) return `Field label is required for ${field.field_type}`;
    if (!field.field_key) return `Field key is required for ${field.field_type}`;
    
    // Add number field validation
    if (field.field_type === 'number') {
      if (field.min !== '' && field.max !== '' && parseFloat(field.min) > parseFloat(field.max)) {
        return `Minimum value cannot be greater than maximum for ${field.field_label}`;
      }
      if (field.default_value !== '' && 
          ((field.min !== '' && parseFloat(field.default_value) < parseFloat(field.min)) ||
          (field.max !== '' && parseFloat(field.default_value) > parseFloat(field.max)))) {
        return `Default value must be between min and max for ${field.field_label}`;
      }
    }
    
    if (field.field_type === 'email' && field.custom_email_regex) {
      try {
        new RegExp(field.custom_email_regex);
      } catch {
        return `Invalid regex pattern for ${field.field_label}`;
      }
    }
    
    if (['select', 'checkbox', 'radio'].includes(field.field_type)) {
      if (!field.field_options || field.field_options.length === 0) return `Options are required for ${field.field_label}`;
      for (const option of field.field_options) {
        if (!option.key) return `Option key is required for ${field.field_label}`;
        if (!option.label) return `Option label is required for ${field.field_label}`;
      }
      const optionKeys = field.field_options.map(opt => opt.key);
      if (new Set(optionKeys).size !== optionKeys.length) return `Option keys must be unique for ${field.field_label}`;
    }
    
    if (field.field_type === 'table') {
      if (!field.field_columns || field.field_columns.length === 0) return `At least one column is required for table ${field.field_label}`;
      for (const column of field.field_columns) {
        if (!column.key) return `Column key is required for table ${field.field_label}`;
        if (!column.label) return `Column label is required for table ${field.field_label}`;
        
        // Add table column number validation
        if (column.type === 'number') {
          if (column.min !== '' && column.max !== '' && parseFloat(column.min) > parseFloat(column.max)) {
            return `Minimum value cannot be greater than maximum for column ${column.label} in table ${field.field_label}`;
          }
          if (column.default_value !== '' && 
              ((column.min !== '' && parseFloat(column.default_value) < parseFloat(column.min)) ||
              (column.max !== '' && parseFloat(column.default_value) > parseFloat(column.max)))) {
            return `Default value must be between min and max for column ${column.label} in table ${field.field_label}`;
          }
        }
        
        if (['select', 'checkbox', 'radio'].includes(column.type)) {
          if (!column.options || column.options.length === 0) return `Options are required for column ${column.label} in table ${field.field_label}`;
          for (const option of column.options) {
            if (!option.key) return `Option key is required for column ${column.label} in table ${field.field_label}`;
            if (!option.label) return `Option label is required for column ${column.label} in table ${field.field_label}`;
          }
          const optionKeys = column.options.map(opt => opt.key);
          if (new Set(optionKeys).size !== optionKeys.length) return `Option keys must be unique for column ${column.label} in table ${field.field_label}`;
        }
      }
    }
  }
  
  return null;
};

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    const formData = {
      title: form.title,
      description: form.description,
      fields: form.fields.map((field, index) => {
        const fieldData = {
          field_type: field.field_type,
          field_key: field.field_key,
          field_label: field.field_label,
          field_required: field.field_required || false,
          field_placeholder: field.field_placeholder || '',
          default_value: field.default_value || null,
          field_options: field.field_options ? field.field_options.map(opt => ({
            key: opt.key,
            label: opt.label,
            is_default: opt.is_default || false
          })) : null,
          field_order: index,
          field_columns: field.field_columns ? field.field_columns.map(col => ({
            key: col.key,
            label: col.label,
            type: col.type,
            required: col.required || false,
            default_value: col.default_value || null,
            min: col.min ? parseFloat(col.min) : null,
            max: col.max ? parseFloat(col.max) : null,
            min_date: col.min_date || null,
            max_date: col.max_date || null,
            options: col.options ? col.options.map(opt => ({
              key: opt.key,
              label: opt.label,
              is_default: opt.is_default || false
            })) : null
          })) : null,
          field_rows: field.labeled_rows?.length || 1,
          labeled_rows: field.labeled_rows ? field.labeled_rows.map(row => ({
            label: row.label,
            isFixed: row.isFixed,
            values: row.values || []
          })) : null,
          custom_email_regex: field.custom_email_regex || null // Add custom_email_regex
        };
        if (field.field_type === 'date') {
          fieldData.min_date = field.min_date || null;
          fieldData.max_date = field.max_date || null;
        }
        if (field.field_type === 'number') {
          fieldData.min = field.min ? parseFloat(field.min) : null;
          fieldData.max = field.max ? parseFloat(field.max) : null;
        }
        return fieldData;
      })
    };

    console.log('Form Data Payload:', JSON.stringify(formData, null, 2));

    try {
      if (isEditMode) {
        await axios.put(`${API_BASE_URL}/api/forms/${id}`, formData);
        setSuccess('Form updated successfully!');
        setTimeout(() => navigate('/'), 1500);
      } else {
        await axios.post(`${API_BASE_URL}/api/forms`, formData);
        setSuccess('Form created successfully!');
        setTimeout(() => navigate('/'), 1500);
      }
    } catch (error) {
      console.error('Error saving form:', error);
      const errorMessage = error.response?.data?.details || error.response?.data?.error || error.response?.data?.message || 'Failed to save form';
      setError(errorMessage);
    }
  };

  const handleAddRow = (fieldIndex) => {
    const updatedFields = [...form.fields];
    const field = updatedFields[fieldIndex];

    if (!field.labeled_rows) {
      field.labeled_rows = [];
    }

    field.labeled_rows.push({
      label: `Row ${field.labeled_rows.length + 1}`,
      isFixed: false,
      values: field.field_columns?.map(() => '') || []
    });

    setForm({ ...form, fields: updatedFields });
  };

  const handleRowLabelChange = (fieldIndex, rowIndex, value) => {
    const updatedFields = [...form.fields];
    const field = updatedFields[fieldIndex];

    if (!field.labeled_rows) {
      field.labeled_rows = [];
    }

    if (!field.labeled_rows[rowIndex]) {
      field.labeled_rows[rowIndex] = { label: '', isFixed: false };
    }

    field.labeled_rows[rowIndex].label = value;
    setForm({ ...form, fields: updatedFields });
  };

  const handleRowFixedToggle = (fieldIndex, rowIndex) => {
    const updatedFields = [...form.fields];
    const field = updatedFields[fieldIndex];

    if (!field.labeled_rows) {
      field.labeled_rows = [];
    }

    if (!field.labeled_rows[rowIndex]) {
      field.labeled_rows[rowIndex] = { label: '', isFixed: false };
    }

    field.labeled_rows[rowIndex].isFixed = !field.labeled_rows[rowIndex].isFixed;
    setForm({ ...form, fields: updatedFields });
  };

  const handleRowDelete = (fieldIndex, rowIndex) => {
    const updatedFields = [...form.fields];
    const field = updatedFields[fieldIndex];

    if (field.labeled_rows && field.labeled_rows.length > rowIndex) {
      field.labeled_rows.splice(rowIndex, 1);
      setForm({ ...form, fields: updatedFields });
    }
  };

  const handleFixedRowValueChange = (fieldIndex, rowIndex, colIndex, value) => {
    const updatedFields = [...form.fields];
    const field = updatedFields[fieldIndex];

    if (!field.labeled_rows) {
      field.labeled_rows = [];
    }

    if (!field.labeled_rows[rowIndex]) {
      field.labeled_rows[rowIndex] = { label: '', isFixed: false, values: [] };
    }

    if (!field.labeled_rows[rowIndex].values) {
      field.labeled_rows[rowIndex].values = [];
    }

    field.labeled_rows[rowIndex].values[colIndex] = value;
    setForm({ ...form, fields: updatedFields });
  };

  const handleColumnChange = (fieldIndex, columnIndex, property, value) => {
    const updatedFields = [...form.fields];
    const field = updatedFields[fieldIndex];

    if (!field.field_columns) {
      field.field_columns = [];
    }

    if (!field.field_columns[columnIndex]) {
      field.field_columns[columnIndex] = {};
    }

    field.field_columns[columnIndex][property] = value;
    if (property === 'options') {
      if ((field.field_columns[columnIndex].type === 'radio' || field.field_columns[columnIndex].type === 'select') && value.some(opt => opt.is_default)) {
        field.field_columns[columnIndex].options = value.map((opt, i) => ({
          ...opt,
          is_default: opt.is_default && value.filter(o => o.is_default).length === 1
        }));
      }
    }
    setForm({ ...form, fields: updatedFields });
  };

  const handleAddColumn = (fieldIndex) => {
    const updatedFields = [...form.fields];
    const field = updatedFields[fieldIndex];

    if (!field.field_columns) {
      field.field_columns = [];
    }

    field.field_columns.push({
      key: '',
      label: '',
      type: 'text',
      required: false,
      default_value: '',
      options: []
    });

    setForm({ ...form, fields: updatedFields });
  };

  const handleDeleteColumn = (fieldIndex, columnIndex) => {
    const updatedFields = [...form.fields];
    const field = updatedFields[fieldIndex];

    if (field.field_columns && field.field_columns.length > columnIndex) {
      field.field_columns.splice(columnIndex, 1);

      if (field.labeled_rows) {
        field.labeled_rows.forEach(row => {
          if (row.values && row.values.length > columnIndex) {
            row.values.splice(columnIndex, 1);
          }
        });
      }

      setForm({ ...form, fields: updatedFields });
    }
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (!active || !over || active.id === over.id) return;

    const oldIndex = form.fields.findIndex(field => `field-${form.fields.indexOf(field)}` === active.id);
    const newIndex = form.fields.findIndex(field => `field-${form.fields.indexOf(field)}` === over.id);

    const updatedFields = [...form.fields];
    const [movedField] = updatedFields.splice(oldIndex, 1);
    updatedFields.splice(newIndex, 0, movedField);

    updatedFields.forEach((field, index) => {
      field.field_order = index;
    });

    setForm({ ...form, fields: updatedFields });
  };

  const renderPreview = () => {
    return (
      <Dialog open={previewOpen} onClose={() => setPreviewOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>Form Preview</DialogTitle>
        <DialogContent sx={{ overflowX: 'auto' }}>
          <Paper elevation={3} sx={{ p: { xs: 2, sm: 3 }, mt: 2 }}>
            <Typography variant="h3" gutterBottom>
              {form.title || 'Untitled Form'}
            </Typography>

            {form.description && (
              <Typography variant="body1" sx={{ mb: 4, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                {form.description}
              </Typography>
            )}

            {form.fields.map((field, index) => (
              <Box key={index} sx={{ mb: 3 }}>
                {field.field_type !== 'section' && field.field_type !== 'table' && (
                  <Typography variant="subtitle1" gutterBottom sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                    {field.field_label}
                    {field.field_required && <span style={{ color: 'red' }}>*</span>}
                  </Typography>
                )}

                {field.field_type === 'text' && (
                  <TextField
                    fullWidth
                    variant="outlined"
                    size="small"
                    placeholder={field.field_placeholder}
                    defaultValue={field.default_value}
                  />
                )}

                {field.field_type === 'textarea' && (
                  <TextField
                    fullWidth
                    multiline
                    rows={4}
                    variant="outlined"
                    size="small"
                    placeholder={field.field_placeholder}
                    defaultValue={field.default_value}
                  />
                )}

                {field.field_type === 'number' && (
                  <TextField
                    fullWidth
                    type="number"
                    variant="outlined"
                    size="small"
                    placeholder={field.field_placeholder}
                    defaultValue={field.default_value}
                    inputProps={{ min: field.min, max: field.max }}
                  />
                )}

                {field.field_type === 'tel' && (
                  <TextField
                    fullWidth
                    type="tel"
                    variant="outlined"
                    size="small"
                    placeholder={field.field_placeholder}
                    defaultValue={field.default_value}
                  />
                )}

                {field.field_type === 'email' && (
                  <TextField
                    fullWidth
                    type="email"
                    variant="outlined"
                    size="small"
                    placeholder={field.field_placeholder}
                    defaultValue={field.default_value}
                  />
                )}

                {field.field_type === 'date' && (
                  <TextField
                    fullWidth
                    type="date"
                    variant="outlined"
                    size="small"
                    InputLabelProps={{ shrink: true }}
                    defaultValue={field.default_value}
                    inputProps={{
                      min: field.min_date || undefined,
                      max: field.max_date || undefined
                    }}
                  />
                )}

                {field.field_type === 'select' && (
                  <FormControl fullWidth size="small">
                    <InputLabel>{field.field_label}</InputLabel>
                    <Select
                      variant="outlined"
                      defaultValue={field.field_options?.find(opt => opt.is_default)?.key || ''}
                    >
                      {Array.isArray(field.field_options) && field.field_options.length > 0 ? (
                        field.field_options.map((option, i) => (
                          <MenuItem key={option.key || i} value={option.key}>
                            {option.label || 'Unnamed Option'}
                          </MenuItem>
                        ))
                      ) : (
                        <MenuItem disabled>No options available</MenuItem>
                      )}
                    </Select>
                  </FormControl>
                )}

                {field.field_type === 'checkbox' && (
                  <FormControl component="fieldset">
                    <Typography variant="subtitle1" gutterBottom sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      {field.field_label}
                      {field.field_required && <span style={{ color: 'red' }}>*</span>}
                    </Typography>
                    {Array.isArray(field.field_options) && field.field_options.length > 0 ? (
                      field.field_options.map((option, i) => (
                        <FormControlLabel
                          key={option.key || i}
                          control={<Checkbox size="small" defaultChecked={option.is_default || false} />}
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

                {field.field_type === 'radio' && (
                  <FormControl component="fieldset">
                    <Typography variant="subtitle1" gutterBottom sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      {field.field_label}
                      {field.field_required && <span style={{ color: 'red' }}>*</span>}
                    </Typography>
                    <RadioGroup defaultValue={field.field_options?.find(opt => opt.is_default)?.key || ''}>
                      {Array.isArray(field.field_options) && field.field_options.length > 0 ? (
                        field.field_options.map((option, i) => (
                          <FormControlLabel
                            key={option.key || i}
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
                      {field.field_label || 'Unnamed Section'}
                    </Typography>
                  </FormControl>
                )}

                {field.field_type === 'table' && (
                  <TableContainer component={Paper} sx={{ overflowX: 'auto' }}>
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
                          field.labeled_rows.map((row, rowIndex) => {
                            const isFixed = row.isFixed;
                            return (
                              <TableRow key={rowIndex}>
                                {field.labeled_rows?.length > 0 && (
                                  <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                                    {row.label || `Row ${rowIndex + 1}`}
                                    {isFixed && (
                                      <Typography variant="caption" display="block" color="textSecondary">
                                        (Static)
                                      </Typography>
                                    )}
                                  </TableCell>
                                )}
                                {Array.isArray(field.field_columns) && field.field_columns.map((column, colIndex) => {
                                  const cellValue = row.values?.[colIndex];
                                  if (isFixed && cellValue !== undefined && cellValue !== '') {
                                    return (
                                      <TableCell key={colIndex} sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                                        {cellValue}
                                      </TableCell>
                                    );
                                  } else {
                                    return (
                                      <TableCell key={colIndex}>
                                        {column.type === 'text' && (
                                          <TextField
                                            fullWidth
                                            size="small"
                                            defaultValue={column.default_value}
                                          />
                                        )}
                                        {column.type === 'number' && (
                                          <TextField
                                            fullWidth
                                            type="number"
                                            size="small"
                                            defaultValue={column.default_value}
                                            inputProps={{ min: column.min, max: column.max }}
                                          />
                                        )}
                                        {column.type === 'date' && (
                                          <TextField
                                            fullWidth
                                            type="date"
                                            size="small"
                                            defaultValue={column.default_value}
                                            InputLabelProps={{ shrink: true }}
                                            inputProps={{ min: column.min_date, max: column.max_date }}
                                          />
                                        )}
                                        {column.type === 'select' && (
                                          <FormControl fullWidth size="small">
                                            <Select defaultValue={Array.isArray(column.options) && column.options.find(opt => opt.is_default)?.key || ''}>
                                              {Array.isArray(column.options) && column.options.length > 0 ? (
                                                column.options.map((option, i) => (
                                                  <MenuItem key={option.key || i} value={option.key}>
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
                                              column.options.map((option, i) => (
                                                <FormControlLabel
                                                  key={option.key || i}
                                                  control={<Checkbox size="small" defaultChecked={option.is_default || false} />}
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
                                            <RadioGroup defaultValue={Array.isArray(column.options) && column.options.find(opt => opt.is_default)?.key || ''}>
                                              {Array.isArray(column.options) && column.options.length > 0 ? (
                                                column.options.map((option, i) => (
                                                  <FormControlLabel
                                                    key={option.key || i}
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
                                  }
                                })}
                              </TableRow>
                            );
                          })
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
                                      defaultValue={column.default_value}
                                    />
                                  )}
                                  {column.type === 'number' && (
                                    <TextField
                                      fullWidth
                                      type="number"
                                      size="small"
                                      defaultValue={column.default_value}
                                      inputProps={{ min: column.min, max: column.max }}
                                    />
                                  )}
                                  {column.type === 'date' && (
                                    <TextField
                                      fullWidth
                                      type="date"
                                      size="small"
                                      defaultValue={column.default_value}
                                      InputLabelProps={{ shrink: true }}
                                      inputProps={{ min: column.min_date, max: column.max_date }}
                                    />
                                  )}
                                  {column.type === 'select' && (
                                    <FormControl fullWidth size="small">
                                      <Select defaultValue={Array.isArray(column.options) && column.options.find(opt => opt.is_default)?.key || ''}>
                                        {Array.isArray(column.options) && column.options.length > 0 ? (
                                          column.options.map((option, i) => (
                                            <MenuItem key={option.key || i} value={option.key}>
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
                                        column.options.map((option, i) => (
                                          <FormControlLabel
                                            key={option.key || i}
                                            control={<Checkbox size="small" defaultChecked={option.is_default || false} />}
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
                                      <RadioGroup defaultValue={Array.isArray(column.options) && column.options.find(opt => opt.is_default)?.key || ''}>
                                        {Array.isArray(column.options) && column.options.length > 0 ? (
                                          column.options.map((option, i) => (
                                            <FormControlLabel
                                              key={option.key || i}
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
                  </TableContainer>
                )}
              </Box>
            ))}
          </Paper>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPreviewOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    );
  };

  if (loading) return (
    <Container sx={{ mt: { xs: 2, sm: 4 }, display: 'flex', justifyContent: 'center' }}>
      <CircularProgress />
    </Container>
  );

  return (
    <Container maxWidth="lg" sx={{ mt: { xs: 2, sm: 4 }, px: { xs: 1, sm: 2 } }}>
      <Paper elevation={3} sx={{ p: { xs: 2, sm: 4 } }}>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'stretch', sm: 'center' }, mb: 3, gap: 2 }}>
          <Box>
            <Typography variant="h3" gutterBottom>
              {isEditMode ? 'Refine your form' : 'Build a smarter form'}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Add fields, arrange them with drag and drop, and preview the full experience before publishing.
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
              variant="contained"
              startIcon={<Visibility />}
              onClick={() => setPreviewOpen(true)}
              disabled={!form.title}
              sx={{ width: { xs: '100%', sm: 'auto' } }}
            >
              Preview
            </Button>
          </Box>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 3 }}>
            {success}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <Stack spacing={3}>
            <TextField
              fullWidth
              label="Form Title"
              name="title"
              value={form.title}
              onChange={handleFormChange}
              required
              error={!form.title}
              helperText={!form.title ? 'Title is required' : ''}
              size="small"
            />

            <TextField
              fullWidth
              label="Form Description"
              name="description"
              value={form.description}
              onChange={handleFormChange}
              multiline
              rows={2}
              size="small"
            />

            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={form.fields.map((_, index) => `field-${index}`)} strategy={verticalListSortingStrategy}>
                {form.fields.map((field, index) => (
                  <SortableField
                    key={`field-${index}`}
                    field={field}
                    index={index}
                    handleFieldChange={handleFieldChange}
                    handleDeleteField={handleDeleteField}
                    handleAddRow={handleAddRow}
                    handleRowLabelChange={handleRowLabelChange}
                    handleRowFixedToggle={handleRowFixedToggle}
                    handleRowDelete={handleRowDelete}
                    handleFixedRowValueChange={handleFixedRowValueChange}
                    handleColumnChange={handleColumnChange}
                    handleAddColumn={handleAddColumn}
                    handleDeleteColumn={handleDeleteColumn}
                    handleOptionChange={handleOptionChange}
                    handleOptionDelete={handleOptionDelete}
                    handleAddOption={handleAddOption}
                  />
                ))}
              </SortableContext>
            </DndContext>

            <Button
              variant="outlined"
              startIcon={<Add />}
              onClick={() => {
                const newField = {
                  field_type: selectedType,
                  field_key: `field_${Date.now()}`,
                  field_label: selectedType === 'section' ? 'New Section' : '',
                  field_required: false,
                  field_order: form.fields.length
                };

                if (selectedType === 'section') {
                  newField.is_section = true;
                } else if (selectedType === 'table') {
                  newField.field_columns = [{
                    key: `col_${Date.now()}`,
                    label: '',
                    type: 'text',
                    required: false,
                    default_value: '',
                    options: []
                  }];
                  newField.labeled_rows = [];
                } else if (['select', 'checkbox', 'radio'].includes(selectedType)) {
                  newField.field_options = [{ key: `opt_${Date.now()}`, label: '', is_default: false }];
                } else {
                  newField.field_placeholder = '';
                  newField.default_value = '';
                  if (selectedType === 'number') {
                    newField.min = '';
                    newField.max = '';
                  }
                  if (selectedType === 'date') {
                    newField.min_date = '';
                    newField.max_date = '';
                  }
                  if (selectedType === 'email') {
                    newField.custom_email_regex = '';
                  }
                }

                setForm({
                  ...form,
                  fields: [...form.fields, newField]
                });
              }}
            >
              Add Field
            </Button>

            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              disabled={form.fields.some(f =>
                !f.field_key || !f.field_label ||
                (['select', 'checkbox', 'radio'].includes(f.field_type) && (!f.field_options || f.field_options.some(opt => !opt.key || !opt.label))) ||
                (f.field_type === 'table' && (!f.field_columns || f.field_columns.some(col => !col.key || !col.label || (['select', 'checkbox', 'radio'].includes(col.type) && (!col.options || col.options.some(opt => !opt.key || !opt.label)))))) ||
                (f.field_type === 'email' && f.custom_email_regex && (() => { try { new RegExp(f.custom_email_regex); return false; } catch { return true; } })())
              )}
            >
              {isEditMode ? 'Update Form' : 'Create Form'}
            </Button>
          </Stack>
        </form>
      </Paper>
      {renderPreview()}
    </Container>
  );
};

export default FormBuilder;
