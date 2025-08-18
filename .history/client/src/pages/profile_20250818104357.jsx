import React, { useEffect, useState } from 'react';
import { User, Mail, CheckCircle, LogOut } from 'lucide-react';

function Profile() {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("authToken");

    if (!token) {
      window.location.href = "/"; // redirect to login if no token
      return;
    }

    fetch("http://localhost:8000/me", {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`,
      },
    })
      .then(res => {
        if (!res.ok) {
          throw new Error("Failed to fetch user");
        }
        return res.json();
      })
      .then(data => {
        setCurrentUser(data);
        setLoading(false);
      })
      .catch(() => {
        localStorage.removeItem("authToken");
        window.location.href = "/"; // back to login
      });
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    localStorage.removeItem("authToken");
    window.location.href = "/";
  };

  if (loading) {
    return <p className="text-center mt-10">Loading profile...</p>;
  }

  if (!currentUser) {
    return <p className="text-center mt-10">No user data</p>;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md text-center">
        <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
        <h1 className="text-2xl font-semibold mb-2">
          Welcome, {currentUser.username} 🎉
        </h1>
        <p className="text-gray-600 mb-6">Glad to have you back!</p>

        <div className="space-y-3 text-left">
          <p className="flex items-center gap-2">
            <User className="w-5 h-5 text-green-600" /> {currentUser.username}
          </p>
          <p className="flex items-center gap-2">
            <Mail className="w-5 h-5 text-blue-600" /> {currentUser.email}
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
