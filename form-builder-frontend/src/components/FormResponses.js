import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container, Typography, Paper, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow,
  Button, CircularProgress, Alert, Box, IconButton,
  Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions
} from '@mui/material';
import { ArrowBack, Delete } from '@mui/icons-material';
import axios from 'axios';
import API_BASE_URL from '../config/api';

const FormResponses = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [responses, setResponses] = useState([]);
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [responseToDelete, setResponseToDelete] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    const fetchResponses = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/forms/${id}/responses`);
        setForm(response.data.form);
        setResponses(response.data.responses);
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to load responses');
        setLoading(false);
      }
    };
    fetchResponses();
  }, [id]);

  const handleDeleteClick = (responseId) => {
    setResponseToDelete(responseId);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      await axios.delete(`${API_BASE_URL}/api/responses/${responseToDelete}`);
      setResponses(responses.filter(response => response.id !== responseToDelete));
      setSnackbar({
        open: true,
        message: 'Response deleted successfully',
        severity: 'success'
      });
    } catch (err) {
      setSnackbar({
        open: true,
        message: err.response?.data?.error || 'Failed to delete response',
        severity: 'error'
      });
    } finally {
      setDeleteConfirmOpen(false);
      setResponseToDelete(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteConfirmOpen(false);
    setResponseToDelete(null);
  };

  const handleSnackbarClose = () => {
    setSnackbar({ ...snackbar, open: false });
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
        <Typography variant="h3">{form?.title} - Responses</Typography>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate(`/`)}
          variant="outlined"
          sx={{ width: { xs: '100%', sm: 'auto' } }}
        >
          Back to Forms
        </Button>
      </Box>

      {responses.length === 0 ? (
        <Typography variant="body1" sx={{ textAlign: 'center', mt: 4 }}>
          No responses yet for this form.
        </Typography>
      ) : (
        <>
          <TableContainer component={Paper} sx={{ overflowX: 'auto' }}>
            <Table sx={{ minWidth: { xs: 'auto', sm: 650 } }}>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>#</TableCell>
                  <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Submitted At</TableCell>
                  <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {responses.map((response, index) => (
                  <TableRow key={response.id}>
                    <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{index + 1}</TableCell>
                    <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                      {new Date(response.submitted_at).toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        <Button
                          variant="outlined"
                          onClick={() => navigate(`/responses/${response.id}`)}
                          sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                        >
                          View Details
                        </Button>
                        <IconButton
                          onClick={() => handleDeleteClick(response.id)}
                          color="error"
                        >
                          <Delete />
                        </IconButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Dialog
            open={deleteConfirmOpen}
            onClose={handleDeleteCancel}
            fullWidth
            maxWidth="xs"
          >
            <DialogTitle>Confirm Delete</DialogTitle>
            <DialogContent>
              <DialogContentText>
                Are you sure you want to delete this response? This action cannot be undone.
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

          {snackbar.open && (
            <Alert
              severity={snackbar.severity}
              onClose={handleSnackbarClose}
              sx={{ position: 'fixed', bottom: { xs: 8, sm: 16 }, right: { xs: 8, sm: 16 }, width: { xs: '90%', sm: 'auto' } }}
            >
              {snackbar.message}
            </Alert>
          )}
        </>
      )}
    </Container>
  );
};

export default FormResponses;
