import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("authToken"); // ✅ must match Register.js
    if (!token) {
      // no token = not logged in
      navigate("/");
      return;
    }

    // fetch user info from backend
    const fetchUser = async () => {
      try {
        const res = await fetch("http://localhost:8000/users/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) throw new Error("Failed to fetch profile");

        const data = await res.json();
        setUser(data);
      } catch (err) {
        console.error(err);
        // if token is expired/invalid, clear and go home
        localStorage.removeItem("authToken");
        navigate("/");
      }
    };

    fetchUser();
  }, [navigate]);

  if (!user) {
    return <p className="text-center mt-10">Loading profile...</p>;
  }

  return (
    <div className="max-w-lg mx-auto mt-10 bg-white shadow-md rounded-xl p-6">
      <h1 className="text-2xl font-semibold mb-4">Welcome, {user.username} 🎉</h1>
      <p><strong>Email:</strong> {user.email}</p>
      <p><strong>Joined:</strong> {new Date(user.created_at).toLocaleDateString()}</p>

      <button
        onClick={() => {
          localStorage.removeItem("authToken");
          navigate("/");
        }}
        className="mt-6 w-full bg-red-500 text-white py-2 rounded-xl hover:bg-red-600 transition"
      >
        Logout
      </button>
    </div>
  );
}

export default Profile;
