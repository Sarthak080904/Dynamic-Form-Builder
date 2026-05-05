import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import FormList from './components/FormList';
import FormBuilder from './components/FormBuilder';
import FormView from './components/FormView';
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import FormResponses from './components/FormResponses';
import ResponseDetail from './components/ResponseDetail';

const theme = createTheme({
  palette: {
    primary: {
      main: '#0f766e',
      light: '#5eead4',
      dark: '#134e4a',
    },
    secondary: {
      main: '#f97316',
    },
    background: {
      default: '#f4f7f4',
      paper: '#ffffff',
    },
    text: {
      primary: '#1f2937',
      secondary: '#4b5563',
    },
  },
  typography: {
    fontFamily: "'Segoe UI', 'Inter', 'Roboto', sans-serif",
    h3: {
      fontWeight: 700,
      letterSpacing: '-0.03em',
      fontSize: 'clamp(2rem, 3vw, 3rem)',
    },
    h4: {
      fontSize: 'clamp(1.6rem, 2.3vw, 2.4rem)',
      lineHeight: 1.2,
      fontWeight: 700,
    },
    h5: {
      fontSize: 'clamp(1.2rem, 2vw, 1.8rem)',
      fontWeight: 700,
    },
    body1: {
      fontSize: '1rem',
    },
    subtitle1: {
      fontSize: '1rem',
      fontWeight: 600,
    },
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 24,
          boxShadow: '0 18px 50px rgba(15, 23, 42, 0.08)',
          backgroundImage: 'none',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 999,
          fontSize: '0.95rem',
          padding: '10px 18px',
          textTransform: 'none',
          fontWeight: 700,
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          padding: '10px',
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: 'outlined',
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          backgroundColor: '#fbfffe',
        },
      },
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Routes>
          <Route path="/" element={<FormList />} />
          <Route path="/forms/new" element={<FormBuilder />} />
          <Route path="/forms/:id/edit" element={<FormBuilder />} />
          <Route path="/forms/:id/view" element={<FormView />} />
          <Route path="/forms/:id/responses" element={<FormResponses />} />
          <Route path="/responses/:id" element={<ResponseDetail />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
