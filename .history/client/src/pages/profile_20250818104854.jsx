import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Profile() {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true); // prevent premature redirect
  const navigate = useNavigate();

  useEffect(() => {
    const userData = localStorage.getItem("currentUser");
    if (userData) {
      setCurrentUser(JSON.parse(userData));
    } else {
      navigate("/register"); // only redirect if no user
    }
    setLoading(false);
  }, [navigate]);

  if (loading) return <p className="text-center mt-10">Loading...</p>;

  return (
    <div className="max-w-3xl mx-auto mt-10 p-6 bg-white/10 rounded-2xl shadow-lg text-center">
      <h1 className="text-3xl font-bold mb-4">Welcome, {currentUser?.name} 🎉</h1>
      <p className="text-lg">Email: {currentUser?.email}</p>
    </div>
  );
}

export default Profile;
