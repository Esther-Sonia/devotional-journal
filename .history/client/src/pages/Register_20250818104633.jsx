import React, { useState } from "react";
import { User, Mail, Lock, Eye, EyeOff, UserPlus, LogIn, CheckCircle } from "lucide-react";

function Register() {
  const [isLogin, setIsLogin] = useState(false);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState(null);

  const toggleAuthMode = () => {
    setIsLogin(!isLogin);
    setMessage(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);

    try {
      const url = isLogin
        ? "http://localhost:8000/token" // login endpoint
        : "http://localhost:8000/register"; // register endpoint

      const body = isLogin
        ? new URLSearchParams({ username, password }) // OAuth2 login expects form data
        : JSON.stringify({ username, email, password });

      const headers = isLogin
        ? { "Content-Type": "application/x-www-form-urlencoded" }
        : { "Content-Type": "application/json" };

      const response = await fetch(url, {
        method: "POST",
        headers,
        body,
      });

      if (!response.ok) {
        throw new Error("Failed to authenticate");
      }

      const data = await response.json();

      if (isLogin) {
        // store only the access_token
        localStorage.setItem("authToken", data.access_token);
        window.location.href = "/profile";
      } else {
        setMessage("✅ Registration successful! Please log in now.");
        setIsLogin(true);
      }
    } catch (err) {
      console.error(err);
      setMessage("❌ Something went wrong. Try again.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50">
      <div className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-md">
        <div className="flex justify-center mb-4">
          {isLogin ? (
            <LogIn className="w-12 h-12 text-green-600" />
          ) : (
            <UserPlus className="w-12 h-12 text-green-600" />
          )}
        </div>

        <h1 className="text-2xl font-semibold text-center mb-6">
          {isLogin ? "Login" : "Register"}
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Username */}
          <div className="flex items-center border rounded-lg px-3 py-2">
            <User className="text-gray-400 w-5 h-5 mr-2" />
            <input
              type="text"
              placeholder="Username"
              className="w-full outline-none"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          {/* Email only for register */}
          {!isLogin && (
            <div className="flex items-center border rounded-lg px-3 py-2">
              <Mail className="text-gray-400 w-5 h-5 mr-2" />
              <input
                type="email"
                placeholder="Email"
                className="w-full outline-none"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          )}

          {/* Password */}
          <div className="flex items-center border rounded-lg px-3 py-2">
            <Lock className="text-gray-400 w-5 h-5 mr-2" />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              className="w-full outline-none"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="ml-2"
            >
              {showPassword ? (
                <EyeOff className="w-5 h-5 text-gray-500" />
              ) : (
                <Eye className="w-5 h-5 text-gray-500" />
              )}
            </button>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full bg-green-600 text-white py-2 rounded-xl hover:bg-green-700 transition"
          >
            {isLogin ? "Login" : "Register"}
          </button>
        </form>

        {/* Status message */}
        {message && (
          <p className="mt-4 text-center text-sm text-gray-700">{message}</p>
        )}

        {/* Toggle link */}
        <p className="mt-6 text-center text-sm">
          {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
          <button
            onClick={toggleAuthMode}
            className="text-green-600 font-medium hover:underline"
          >
            {isLogin ? "Register here" : "Login here"}
          </button>
        </p>
      </div>
    </div>
  );
}

export default Register;
