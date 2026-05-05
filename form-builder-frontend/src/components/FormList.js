import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Container, Typography, Button, Paper, IconButton,
  CircularProgress, Alert, Box, Dialog, DialogTitle,
  DialogContent, DialogContentText, DialogActions, Snackbar, Chip, Stack
} from '@mui/material';
import { Add, Visibility, Edit, Delete, ListAlt } from '@mui/icons-material';
import axios from 'axios';
import API_BASE_URL from '../config/api';

const FormList = () => {
  const [forms, setForms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [formToDelete, setFormToDelete] = useState(null);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchForms = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/forms`);
        setForms(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching forms:', err);
        showError('Failed to load forms. Please try again later.');
        setLoading(false);
      }
    };
    fetchForms();
  }, []);

  const showError = (message) => {
    setError(message);
    setSnackbarMessage(message);
    setSnackbarOpen(true);
  };

  const showSuccess = (message) => {
    setError(null);
    setSnackbarMessage(message);
    setSnackbarOpen(true);
  };

  const handleDeleteClick = (formId) => {
    setFormToDelete(formId);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      const response = await axios.delete(`${API_BASE_URL}/api/forms/${formToDelete}`);
      if (response.status === 204) {
        setForms(forms.filter((form) => form.id !== formToDelete));
        showSuccess('Form deleted successfully!');
      }
    } catch (err) {
      console.error('Delete error:', err.response?.data || err.message);
      showError(err.response?.data?.error || 'Failed to delete form. Please try again.');
    } finally {
      setDeleteConfirmOpen(false);
      setFormToDelete(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteConfirmOpen(false);
    setFormToDelete(null);
  };

  const handleSnackbarClose = () => {
    setSnackbarOpen(false);
  };

  if (loading) {
    return (
      <Container sx={{ mt: { xs: 2, sm: 4 }, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: { xs: 2, sm: 4 }, px: { xs: 1, sm: 2 } }}>
      <Paper elevation={3} sx={{ p: { xs: 2, sm: 3 } }}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            alignItems: { xs: 'stretch', sm: 'center' },
            mb: 4,
            gap: 2,
            p: { xs: 2, sm: 3 },
            borderRadius: 5,
            background: 'linear-gradient(135deg, rgba(15,118,110,0.12), rgba(249,115,22,0.10))'
          }}
        >
          <Box>
            <Chip label="Form Builder" color="primary" sx={{ mb: 1, fontWeight: 700 }} />
            <Typography variant="h3" component="h1">
              Manage forms without the clutter
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mt: 1, maxWidth: 580 }}>
              Create, publish, review, and refine dynamic forms from one clean dashboard.
            </Typography>
          </Box>
          <Button
            component={Link}
            to="/forms/new"
            variant="contained"
            startIcon={<Add />}
            sx={{ width: { xs: '100%', sm: 'auto' } }}
          >
            Create New Form
          </Button>
        </Box>

        {forms.length === 0 ? (
          <Typography variant="body1" sx={{ mt: 2, textAlign: 'center' }}>
            No forms found. Create your first form!
          </Typography>
        ) : (
          <Stack spacing={2}>
            {forms.map((form) => (
              <Paper
                key={form.id}
                sx={{
                  p: { xs: 2, sm: 2.5 },
                  border: '1px solid rgba(15, 118, 110, 0.08)',
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: '0 18px 40px rgba(15, 23, 42, 0.12)',
                  }
                }}
              >
                <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 2, justifyContent: 'space-between' }}>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="h5" sx={{ mb: 1 }}>
                      {form.title}
                    </Typography>
                    <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                      {form.description || 'No description provided yet.'}
                    </Typography>
                    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                      <Chip label={`${form.response_count || 0} responses`} color="primary" variant="outlined" />
                      <Chip label={`Form #${form.id}`} variant="outlined" />
                    </Stack>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
                    <IconButton onClick={() => navigate(`/forms/${form.id}/view`)} color="primary">
                      <Visibility />
                    </IconButton>
                    <IconButton onClick={() => navigate(`/forms/${form.id}/responses`)} color="info">
                      <ListAlt />
                    </IconButton>
                    <IconButton onClick={() => navigate(`/forms/${form.id}/edit`)} color="secondary">
                      <Edit />
                    </IconButton>
                    <IconButton onClick={() => handleDeleteClick(form.id)} color="error">
                      <Delete />
                    </IconButton>
                  </Box>
                </Box>
              </Paper>
            ))}
          </Stack>
        )}

        <Dialog
          open={deleteConfirmOpen}
          onClose={handleDeleteCancel}
          fullWidth
          maxWidth="xs"
        >
          <DialogTitle>Confirm Delete</DialogTitle>
          <DialogContent>
            <DialogContentText>
              Are you sure you want to delete this form? This action cannot be undone.
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleDeleteCancel}>Cancel</Button>
            <Button
              onClick={handleDeleteConfirm}
              color="error"
              variant="contained"
            >
              Delete
            </Button>
          </DialogActions>
        </Dialog>

        <Snackbar
          open={snackbarOpen}
          autoHideDuration={6000}
          onClose={handleSnackbarClose}
          anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        >
          <Alert
            onClose={handleSnackbarClose}
            severity={error ? 'error' : 'success'}
            sx={{ width: { xs: '90%', sm: '100%' } }}
          >
            {snackbarMessage}
          </Alert>
        </Snackbar>
      </Paper>
    </Container>
  );
};

export default FormList;
