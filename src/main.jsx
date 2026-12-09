import { StrictMode } from 'react'
import { ToastContainer } from "react-toastify";
import { createRoot } from 'react-dom/client'
import "react-toastify/dist/ReactToastify.css";
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <App />

    </AuthProvider>
    <ToastContainer
      position="top-right"
      autoClose={3000}
      theme="light"
    />
  </StrictMode>,
);
