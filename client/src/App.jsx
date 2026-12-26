import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./home";
import Login from "./pages/login";
import Signup from "./pages/signup";
import "./App.css";
import Dashboard from "./pages/Dashboard";
import CreateTimeDrop from "./pages/CreateTimeDrop";
import TimeDropDetail from "./pages/TimeDropDetail";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/create" element={<CreateTimeDrop />} />
        <Route path="/drop/:id" element={<TimeDropDetail />} />  
      </Routes>
    </BrowserRouter>
  );
}

export default App;