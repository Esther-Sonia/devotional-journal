import React, { useEffect, useState } from "react";
import {
  User,
  Mail,
  CheckCircle,
  LogOut,
  Calendar,
  AlertCircle,
  Loader,
  RefreshCw,
  Sparkles,
} from "lucide-react";

function Profile() {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  const fetchCurrentUser = async () => {
    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem("authToken");
      if (!token) throw new Error("No authentication token found");

      const response = await fetch("/api/auth/me", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem("authToken");
          localStorage.removeItem("currentUser");
          window.location.href = "/";
          return;
        }
        throw new Error(`Failed to fetch user data: ${response.statusText}`);
      }

      const userData = await response.json();
      setCurrentUser(userData);
      localStorage.setItem("currentUser", JSON.stringify(userData));
    } catch (err) {
      console.error("Error fetching user data:", err);
      setError(err.message);

      const cachedUserData = localStorage.getItem("currentUser");
      if (cachedUserData) {
        try {
          setCurrentUser(JSON.parse(cachedUserData));
          setError(null);
        } catch {
          setError("Failed to load user data");
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem("authToken");
      if (token) {
        await fetch("/api/auth/logout", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
      }
    } catch (error) {
      console.error("Error during logout:", error);
    } finally {
      localStorage.removeItem("currentUser");
      localStorage.removeItem("authToken");
      window.location.href = "/";
    }
  };

  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return "Invalid date";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-500 via-orange-500 to-amber-600">
        <div className="bg-white/10 backdrop-blur-lg p-8 rounded-3xl shadow-2xl w-full max-w-md text-center border border-white/20">
          <div className="relative">
            <Loader className="w-12 h-12 text-white mx-auto mb-4 animate-spin" />
            <Sparkles className="w-6 h-6 text-amber-200 absolute -top-2 -right-2 animate-pulse" />
          </div>
          <p className="text-white font-medium text-lg">
            Loading your profile...
          </p>
          <p className="text-amber-100 text-sm mt-2">
            Getting your latest information
          </p>
        </div>
      </div>
    );
  }

  if (error && !currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-600 to-orange-700">
        <div className="bg-white/10 backdrop-blur-lg p-8 rounded-2xl shadow-lg w-full max-w-md text-center border border-white/20">
          <AlertCircle className="w-12 h-12 text-red-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-white mb-2">
            Unable to Load Profile
          </h2>
          <p className="text-amber-100 mb-6">{error}</p>
          <div className="space-y-3">
            <button
              onClick={fetchCurrentUser}
              className="w-full bg-amber-500 text-white py-2 px-4 rounded-xl hover:bg-orange-600 transition"
            >
              Try Again
            </button>
            <button
              onClick={handleLogout}
              className="w-full bg-gray-700 text-white py-2 px-4 rounded-xl hover:bg-gray-800 transition"
            >
              <LogOut className="inline w-5 h-5 mr-2" />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-500 via-orange-500 to-amber-600">
      <div className="bg-white/10 backdrop-blur-lg p-8 rounded-3xl shadow-lg w-full max-w-md border border-white/20">
        {error && (
          <div className="mb-4 p-3 bg-red-500/20 border border-red-400 rounded-lg text-white flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            <span className="text-sm">{error}</span>
          </div>
        )}

        <div className="text-center mb-6">
          <CheckCircle className="w-12 h-12 text-white mx-auto mb-4" />
          <h1 className="text-2xl font-semibold mb-2 text-white">
            Welcome, {currentUser?.username} 🎉
          </h1>
          <p className="text-amber-100">Glad to have you back!</p>
        </div>

        <div className="space-y-4 mb-6">
          <div className="p-4 bg-white/10 rounded-xl text-white">
            <h3 className="font-medium mb-3">Profile Information</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <User className="w-5 h-5 text-amber-200" />
                <div>
                  <p className="font-medium">{currentUser?.username}</p>
                  <p className="text-sm text-amber-100">Username</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-orange-200" />
                <div>
                  <p className="font-medium">{currentUser?.email}</p>
                  <p className="text-sm text-amber-100">Email</p>
                </div>
              </div>

              {currentUser?.created_at && (
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-white" />
                  <div>
                    <p className="font-medium">
                      {formatDate(currentUser.created_at)}
                    </p>
                    <p className="text-sm text-amber-100">Member since</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <button
            onClick={fetchCurrentUser}
            disabled={loading}
            className="w-full bg-orange-500 text-white py-2 px-4 rounded-xl hover:bg-orange-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Refreshing..." : "Refresh Profile"}
          </button>

          <button
            onClick={handleLogout}
            className="w-full bg-gray-700 text-white py-2 px-4 rounded-xl hover:bg-gray-800 transition"
          >
            <LogOut className="inline w-5 h-5 mr-2" />
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}

export default Profile;
