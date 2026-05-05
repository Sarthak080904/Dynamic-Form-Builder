import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container, Typography, Paper, List, ListItem,
  ListItemText, Button, CircularProgress, Alert, Box, TableContainer,
  Table, TableHead, TableRow, TableCell, TableBody, Chip
} from '@mui/material';
import { ArrowBack, Download, Visibility } from '@mui/icons-material';
import axios from 'axios';
import API_BASE_URL from '../config/api';

const ResponseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [response, setResponse] = useState(null);
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const responseResponse = await axios.get(`${API_BASE_URL}/api/responses/${id}`);
        const formResponse = await axios.get(`${API_BASE_URL}/api/forms/${responseResponse.data.form_id}`);
        console.log('Raw response data:', responseResponse.data);
        console.log('Form data:', formResponse.data);
        setResponse(responseResponse.data);
        setForm(formResponse.data);
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to load response');
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const getFieldDefinition = (fieldId) => {
    return form?.fields.find(field => field.id === parseInt(fieldId)) || {};
  };

  const getOptionLabel = (fieldId, optionKey) => {
    const field = getFieldDefinition(fieldId);
    if (!field || !field.field_options) return optionKey;
    
    const option = field.field_options.find(opt => opt.key === optionKey);
    return option ? option.label : optionKey;
  };

  const getColumnOptionLabel = (fieldId, columnIndex, optionKey) => {
  const field = getFieldDefinition(fieldId);
  if (!field || !field.field_columns || !field.field_columns[columnIndex]) return optionKey;
  
  const column = field.field_columns[columnIndex];
  
  // Handle checkbox fields (might be boolean or array)
  if (column.type === 'checkbox') {
    if (Array.isArray(optionKey)) {
      return optionKey.map(key => {
        const option = column.options?.find(opt => opt.key == key);
        return option ? option.label : key;
      }).join(', ');
    }
    // For single checkbox (boolean)
    return optionKey ? 'Yes' : 'No';
  }

  // Handle select and radio fields
  if (column.options) {
    const option = column.options.find(opt => opt.key == optionKey);
    return option ? option.label : optionKey;
  }

  return optionKey;
};

  const renderFieldValue = (fieldType, fieldValue, fieldId) => {
    switch (fieldType) {
      case 'checkbox':
        try {
          const values = Array.isArray(fieldValue) ? fieldValue : JSON.parse(fieldValue);
          return (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {values.map((value, i) => (
                <Chip key={i} label={getOptionLabel(fieldId, value)} size="small" />
              ))}
            </Box>
          );
        } catch {
          return fieldValue;
        }

      case 'select':
      case 'radio':
        return getOptionLabel(fieldId, fieldValue);

    case 'table':
  try {
    const tableData = JSON.parse(fieldValue);
    const columns = Array.isArray(tableData.structure) ? tableData.structure : [];
    const rows = Array.isArray(tableData.data) ? tableData.data : [];
    const fieldDefinition = getFieldDefinition(fieldId);
    const labeledRows = Array.isArray(fieldDefinition.labeled_rows) ? fieldDefinition.labeled_rows : [];

    return (
      <Box sx={{ mt: 2 }}>
        <TableContainer component={Paper} sx={{ overflowX: 'auto' }}>
          <Table sx={{ minWidth: { xs: 'auto', sm: 650 } }}>
            <TableHead>
              <TableRow>
                {labeledRows.length > 0 && <TableCell>Row Label</TableCell>}
                {columns.map((col, colIndex) => (
                  <TableCell key={colIndex}>
                    {col?.label || `Column ${colIndex + 1}`}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row, rowIndex) => {
                const rowLabel = labeledRows[rowIndex]?.label || `Row ${rowIndex + 1}`;
                const isStatic = labeledRows[rowIndex]?.isFixed;

                return (
                  <TableRow key={rowIndex}>
                    {labeledRows.length > 0 && (
                      <TableCell>
                        {rowLabel}
                        {isStatic && (
                          <Typography variant="caption" display="block">(Static)</Typography>
                        )}
                      </TableCell>
                    )}
                    {columns.map((col, colIndex) => {
                      let cellValue = row[colIndex];
                      let displayValue = '-';

                      if (cellValue !== undefined && cellValue !== null) {
                        if (col.type === 'checkbox') {
                          if (Array.isArray(cellValue)) {
                            displayValue = cellValue.map(v => {
                              const option = col.options?.find(opt => opt.key == v);
                              return option ? option.label : v;
                            }).join(', ');
                          } else {
                            displayValue = cellValue ? 'Yes' : 'No';
                          }
                        } else if (col.type === 'select' || col.type === 'radio') {
                          const option = col.options?.find(opt => opt.key == cellValue);
                          displayValue = option ? option.label : cellValue;
                        } else {
                          displayValue = cellValue;
                        }
                      }

                      return (
                        <TableCell key={colIndex}>
                          {displayValue}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    );
  } catch (e) {
    console.error('Error rendering table:', e);
    return `Error displaying table: ${e.message}`;
  }
  

      case 'file':
        const extension = fieldValue && fieldValue.split('.').pop().toLowerCase();
        const isImage = ['jpg', 'jpeg', 'png', 'gif'].includes(extension);
        return (
          <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1, flexDirection: { xs: 'column', sm: 'row' } }}>
            {isImage ? (
              <img
                src={`${API_BASE_URL}/uploads/${fieldValue}`}
                alt="Preview"
                style={{ maxWidth: '100%', maxHeight: 200 }}
              />
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Typography variant="body2" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                  File: {fieldValue}
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  <Button
                    variant="contained"
                    size="small"
                    startIcon={<Download />}
                    href={`${API_BASE_URL}/uploads/${fieldValue}`}
                    download
                    sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                  >
                    Download
                  </Button>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<Visibility />}
                    href={`${API_BASE_URL}/uploads/${fieldValue}?preview=true`}
                    target="_blank"
                    sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                  >
                    Preview
                  </Button>
                </Box>
              </Box>
            )}
          </Box>
        );

      default:
        return fieldValue;
    }
  };

  if (loading) return (
    <Container sx={{ display: 'flex', justifyContent: 'center', mt: { xs: 2, sm: 4 } }}>
      <CircularProgress />
    </Container>
  );

  if (error) return (
    <Container sx={{ mt: { xs: 2, sm: 4 }, px: { xs: 1, sm: 2 } }}>
      <Alert severity="error">{error}</Alert>
      <Button sx={{ mt: 2 }} onClick={() => navigate('/')}>Back to Forms</Button>
    </Container>
  );

  return (
    <Container maxWidth="lg" sx={{ mt: { xs: 2, sm: 4 }, px: { xs: 1, sm: 2 } }}>
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', mb: 3, gap: 2 }}>
        <Typography variant="h3">Response Details</Typography>
        <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' }, width: { xs: '100%', sm: 'auto' } }}>
          <Button
            startIcon={<ArrowBack />}
            onClick={() => navigate(`/forms/${response.form_id}/responses`)}
            variant="outlined"
            sx={{ width: { xs: '100%', sm: 'auto' } }}
          >
            Back to Responses
          </Button>
        </Box>
      </Box>

      <Paper elevation={3} sx={{ p: { xs: 2, sm: 3 }, mb: 3 }}>
        <Typography variant="subtitle1" gutterBottom>
          Form: {response.form_title}
        </Typography>
        <Typography variant="subtitle2" gutterBottom>
          Submitted: {response.submitted_at ? new Date(response.submitted_at).toLocaleString() : 'N/A'}
        </Typography>
      </Paper>

      <Paper elevation={3} sx={{ p: { xs: 2, sm: 3 } }}>
        <Typography variant="h6" gutterBottom sx={{ mb: 2 }}>
          Response Data
        </Typography>
        <List>
          {response.responses.map((item, index) => (
            <ListItem key={index} divider>
              <ListItemText
                primary={item.field_label}
                secondary={renderFieldValue(item.field_type, item.field_value, item.field_id)}
                primaryTypographyProps={{ fontWeight: 'bold', fontSize: { xs: '0.875rem', sm: '1rem' } }}
                secondaryTypographyProps={{ component: 'div' }}
              />
            </ListItem>
          ))}
        </List>
      </Paper>
    </Container>
  );
};

export default ResponseDetail;
