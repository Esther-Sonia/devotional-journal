import React, { useEffect, useState } from "react";
import { User, Mail, CheckCircle, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";

function Profile() {
  const [currentUser, setCurrentUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const userData = localStorage.getItem("currentUser");
    if (userData) {
      setCurrentUser(JSON.parse(userData));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    localStorage.removeItem("authToken");
    navigate("/"); // ✅ cleaner redirect than window.location
  };

  if (!currentUser) {
    return <p className="text-center mt-10">Loading profile...</p>;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md text-center">
        <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
        
        <h1 className="text-2xl font-semibold mb-2">
          Welcome, {currentUser.username || "User"} 🎉
        </h1>
        <p className="text-gray-600 mb-6">Glad to have you back!</p>

        <div className="space-y-3 text-left">
          <p className="flex items-center gap-2">
            <User className="w-5 h-5 text-green-600" />{" "}
            {currentUser.username || "No username set"}
          </p>
          <p className="flex items-center gap-2">
            <Mail className="w-5 h-5 text-blue-600" />{" "}
            {currentUser.email || "No email available"}
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="mt-6 w-full bg-gray-600 text-white py-2 px-4 rounded-xl hover:bg-gray-700 transition"
        >
          <LogOut className="inline w-5 h-5 mr-2" />
          Logout
        </button>
      </div>
    </div>
  );
}

export default Profile;
