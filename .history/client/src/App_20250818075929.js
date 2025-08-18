import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Homepage";
import Dashboard from "./pages/Dashboard";
import NewEntry from "./pages/Newentry";
import Register from "./pages/Register";
import ViewEntry from "./pages/ViewEntry";

export default function App() {
  return (
    <Router>
      <Navbar />import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Homepage";
import Dashboard from "./pages/Dashboard";
import NewEntry from "./pages/Newentry";
import Register from "./pages/Register";
import ViewEntry from "./pages/ViewEntry";

export default function App() {
  return (
    <Router>
      <Navbar />
      <div className="p-4">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/new" element={<NewEntry />} />
          <Route path="/register" element={<Register />} />
          <Route path="/view" element={<ViewEntry />} />
        </Routes>
      </div>
    </Router>
  );
}
      <div className="p-4">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/new" element={<NewEntry />} />
          <Route path="/register" element={<Register />} />
          <Route path="/entry/:id" element={<ViewEntry />} />
        </Routes>
      </div>
    </Router>
  );
}
