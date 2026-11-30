import "./App.css";
import { Routes, Route } from "react-router-dom";

// pages
import HomePage from "./pages/HomePage";
import PlaceDetailsPage from "./pages/PlaceDetailsPage";
import AddPlacePage from "./pages/AddPlacePage";
import EditPlacePage from "./pages/EditPlacePage";
import MyPlacesPage from "./pages/MyPlacesPage";
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import ErrorPage from "./pages/ErrorPage";
import NotFoundPage from "./pages/NotFoundPage";

function App() {
  return (
    <div>
      {/* the Navbar goes here later, so it shows on every page */}

      <Routes>
        <Route path="/" element={<HomePage />} />

        {/* places */}
        <Route path="/places/new" element={<AddPlacePage />} />
        <Route path="/places/:placeId" element={<PlaceDetailsPage />} />
        <Route path="/places/:placeId/edit" element={<EditPlacePage />} />
        <Route path="/my-places" element={<MyPlacesPage />} />

        {/* auth */}
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />

        {/* errors */}
        <Route path="/error" element={<ErrorPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  );
}

export default App;
