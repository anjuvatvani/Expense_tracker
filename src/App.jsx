import { BrowserRouter , Routes , Route , Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Expenses from "./pages/Expenses";
import Income from "./pages/Income";
import Budget from "./pages/Budget";
import Category  from "./pages/Category";

import ProtectedRoute  from "./components/ProtectedRoute";

function App(){
  return (
    <BrowserRouter>
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* ProtectedRoute Routes */}
      <Route element={<ProtectedRoute /> }>
          <Route path="/dashboard" element={<Dashboard/>} />
          <Route path="/expenses" element={<Expenses />} />
          <Route path="/income" element={<Income />} />
          <Route path="/budget" element={<Budget />} />
          <Route path="/categories" element={<Category />} />
      </Route>

      {/* Default Route */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      {/* unknown Route */}
      <Route path="*" element={<Navigate to="/" replace /> } />

      <Route path="/register" element={<Register/>} />

    </Routes>

    </BrowserRouter>
  );
}

export default App;










