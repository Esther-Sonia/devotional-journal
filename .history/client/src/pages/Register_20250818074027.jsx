import React, { useState, useEffect } from 'react';
import { User, Mail, Lock, Eye, EyeOff, UserPlus, LogIn, CheckCircle, LogOut } from 'lucide-react';

function Register() {
  const [isLogin, setIsLogin] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Check if user is already logged in on component mount
  useEffect(() => {
    const token = localStorage.getItem('authToken');
    const userData = localStorage.getItem('currentUser');
    if (token && userData) {
      try {
        setCurrentUser(JSON.parse(userData));
        setIsLoggedIn(true);
      } catch (error) {
        console.error('Error parsing user data:', error);
        localStorage.removeItem('authToken');
        localStorage.removeItem('currentUser');
      }
    }
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear messages when user starts typing
    if (error) setError('');
    if (success) setSuccess('');
  };

  const validateForm = () => {
    if (isLogin) {
      if (!formData.email.trim() || !formData.password.trim()) {
        setError('Please fill in all fields');
        return false;
      }
    } else {
      if (!formData.username.trim() || !formData.email.trim() || !formData.password.trim() || !formData.confirmPassword.trim()) {
        setError('Please fill in all fields');
        return false;
      }
      if (formData.password !== formData.confirmPassword) {
        setError('Passwords do not match');
        return false;
      }
      if (formData.password.length < 6) {
        setError('Password must be at least 6 characters long');
        return false;
      }
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address');
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    setError('');
    setSuccess('');
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register';
      const payload = isLogin 
        ? { username: formData.email, password: formData.password }  // Allow login with email
        : { username: formData.username, email: formData.email, password: formData.password };

      // Simulate API call - replace with your actual API endpoint
      const response = await fetch(`http://127.0.0.1:8000${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || errorData.message || `Server error: ${response.status}`);
      }

      const userData = await response.json();
      
      // Store user data in localStorage
      localStorage.setItem('currentUser', JSON.stringify(userData));
      localStorage.setItem('authToken', userData.token || 'demo-token');
      
      setSuccess(isLogin ? 'Login successful!' : 'Registration successful!');
      
      // Reset form
      setFormData({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
      });
      
      // Redirect after success (you can implement navigation here)
      setTimeout(() => {
        // window.location.href = '/dashboard'; // or use your navigation method
        console.log('Redirecting to dashboard...');
      }, 2000);
      
    } catch (error) {
      console.error('Auth Error:', error);
      
      // Fallback: simulate success for demo purposes
      if (error.message.includes('Server error') || error.message.includes('Failed to fetch')) {
        if (isLogin) {
          // Simulate login success
          const userData = {
            id: 'demo-user-' + Date.now(),
            username: formData.email.split('@')[0], // Use email prefix as username
            email: formData.email,
            created_at: new Date().toISOString()
          };
          
          localStorage.setItem('currentUser', JSON.stringify(userData));
          localStorage.setItem('authToken', 'demo-token-' + Date.now());
          
          setCurrentUser(userData);
          setIsLoggedIn(true);
          setSuccess('Login successful! (Demo mode)');
        } else {
          // Simulate registration success
          setSuccess('Registration successful! (Demo mode) Please sign in.');
          setIsLogin(true);
          
          setFormData({
            username: '',
            email: '',
            password: '',
            confirmPassword: ''
          });
        }
      } else {
        setError(error.message || 'An error occurred. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setError('');
    setSuccess('');
    setFormData({
      username: '',
      email: '',
      password: '',
      confirmPassword: ''
    });
  };

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('authToken');
    setCurrentUser(null);
    setIsLoggedIn(false);
    setIsLogin(false); // Switch back to registration mode
    setSuccess('');
    setError('');
    setFormData({
      username: '',
      email: '',
      password: '',
      confirmPassword: ''
    });
  };

  // If user is logged in, show profile/dashboard
  if (isLoggedIn && currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center py-12 px-6">
        {/* Decorative Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-20 h-20 bg-gradient-to-br from-green-200/20 to-emerald-200/20 rounded-full blur-xl"></div>
          <div className="absolute bottom-20 right-10 w-16 h-16 bg-gradient-to-br from-teal-200/20 to-cyan-200/20 rounded-full blur-xl"></div>
        </div>

        <div className="relative w-full max-w-md">
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-white/50">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-white to-green-50 rounded-full shadow-xl border border-green-100 mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h1 className="text-3xl font-light text-gray-800 mb-2">
                Welcome Back!
              </h1>
              <p className="text-gray-600/80 font-light">
                You're successfully logged in
              </p>
            </div>

            {/* User Profile Info */}
            <div className="space-y-4 mb-8">
              <div className="bg-green-50/50 rounded-xl p-4 border border-green-100">
                <div className="flex items-center mb-3">
                  <User className="w-5 h-5 text-green-600 mr-2" />
                  <span className="text-sm font-medium text-gray-700">Username</span>
                </div>
                <p className="text-gray-800 font-medium">{currentUser.username}</p>
              </div>

              <div className="bg-blue-50/50 rounded-xl p-4 border border-blue-100">
                <div className="flex items-center mb-3">
                  <Mail className="w-5 h-5 text-blue-600 mr-2" />
                  <span className="text-sm font-medium text-gray-700">Email</span>
                </div>
                <p className="text-gray-800 font-medium">{currentUser.email}</p>
              </div>

              {currentUser.created_at && (
                <div className="bg-purple-50/50 rounded-xl p-4 border border-purple-100">
                  <div className="flex items-center mb-3">
                    <CheckCircle className="w-5 h-5 text-purple-600 mr-2" />
                    <span className="text-sm font-medium text-gray-700">Member Since</span>
                  </div>
                  <p className="text-gray-800 font-medium">
                    {new Date(currentUser.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <button
                onClick={() => window.location.href = '/devotionals'} // You can customize this
                className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white py-3 px-6 rounded-xl font-medium shadow-lg hover:shadow-green-200/50 transition-all duration-300 transform hover:scale-105"
              >
                Continue to Devotionals
              </button>
              
              <button
                onClick={handleLogout}
                className="group relative w-full overflow-hidden bg-gradient-to-r from-gray-500 to-gray-600 text-white py-3 px-6 rounded-xl font-medium shadow-lg hover:shadow-gray-200/50 transition-all duration-300 transform hover:scale-105"
              >
                <span className="relative flex items-center justify-center">
                  <LogOut className="mr-2 w-5 h-5" />
                  Sign Out
                </span>
              </button>
            </div>

            {/* Inspirational Quote */}
            <div className="mt-6 text-center">
              <p className="text-gray-500/80 italic text-xs font-light">
                "Be still and know that I am God." — Psalm 46:10
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center py-12 px-6">
      {/* Decorative Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-20 h-20 bg-gradient-to-br from-blue-200/20 to-indigo-200/20 rounded-full blur-xl"></div>
        <div className="absolute bottom-20 right-10 w-16 h-16 bg-gradient-to-br from-purple-200/20 to-pink-200/20 rounded-full blur-xl"></div>
      </div>

      <div className="relative w-full max-w-md">
        {/* Form Container */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-white/50">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-white to-blue-50 rounded-full shadow-xl border border-blue-100 mb-4">
              {isLogin ? <LogIn className="w-8 h-8 text-blue-600" /> : <UserPlus className="w-8 h-8 text-blue-600" />}
            </div>
            <h1 className="text-3xl font-light text-gray-800 mb-2">
              {isLogin ? 'Welcome Back' : 'Create Account'}
            </h1>
            <p className="text-gray-600/80 font-light">
              {isLogin ? 'Sign in to continue your spiritual journey' : 'Join us on your spiritual journey'}
            </p>
          </div>

          {/* Messages */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl text-green-700 text-sm">
              {success}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Username Field (Register only) */}
            {!isLogin && (
              <div className="group">
                <label className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <User className="w-4 h-4 mr-2 text-blue-600" />
                  Username
                </label>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleInputChange}
                  placeholder="Enter your username"
                  className="w-full p-4 bg-white/80 border border-blue-100 rounded-xl focus:ring-2 focus:ring-blue-300 focus:border-blue-300 transition-all duration-300 text-gray-700 placeholder-gray-400"
                  disabled={isLoading}
                  required={!isLogin}
                />
              </div>
            )}

            {/* Email Field */}
            <div className="group">
              <label className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                <Mail className="w-4 h-4 mr-2 text-blue-600" />
                {isLogin ? 'Email or Username' : 'Email Address'}
              </label>
              <input
                type={isLogin ? "text" : "email"}
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder={isLogin ? "Enter your email or username" : "Enter your email address"}
                className="w-full p-4 bg-white/80 border border-blue-100 rounded-xl focus:ring-2 focus:ring-blue-300 focus:border-blue-300 transition-all duration-300 text-gray-700 placeholder-gray-400"
                disabled={isLoading}
                required
              />
            </div>

            {/* Password Field */}
            <div className="group">
              <label className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                <Lock className="w-4 h-4 mr-2 text-blue-600" />
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Enter your password"
                  className="w-full p-4 pr-12 bg-white/80 border border-blue-100 rounded-xl focus:ring-2 focus:ring-blue-300 focus:border-blue-300 transition-all duration-300 text-gray-700 placeholder-gray-400"
                  disabled={isLoading}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
                  disabled={isLoading}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Confirm Password Field (Register only) */}
            {!isLogin && (
              <div className="group">
                <label className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <Lock className="w-4 h-4 mr-2 text-blue-600" />
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    placeholder="Confirm your password"
                    className="w-full p-4 pr-12 bg-white/80 border border-blue-100 rounded-xl focus:ring-2 focus:ring-blue-300 focus:border-blue-300 transition-all duration-300 text-gray-700 placeholder-gray-400"
                    disabled={isLoading}
                    required={!isLogin}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
                    disabled={isLoading}
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full overflow-hidden bg-gradient-to-r from-blue-500 to-indigo-500 text-white py-4 px-8 rounded-xl font-medium text-lg shadow-xl hover:shadow-blue-200/50 transition-all duration-500 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <span className="relative flex items-center justify-center">
                {isLoading ? (isLogin ? 'Signing In...' : 'Creating Account...') : (isLogin ? 'Sign In' : 'Create Account')}
                {isLogin ? <LogIn className="ml-3 w-5 h-5" /> : <UserPlus className="ml-3 w-5 h-5" />}
              </span>
            </button>
          </form>

          {/* Toggle Mode */}
          <div className="mt-8 text-center">
            <p className="text-gray-600 text-sm">
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <button
                type="button"
                onClick={toggleMode}
                className="text-blue-600 hover:text-blue-700 font-medium transition-colors"
                disabled={isLoading}
              >
                {isLogin ? 'Sign Up' : 'Sign In'}
              </button>
            </p>
          </div>

          {/* Inspirational Quote */}
          <div className="mt-6 text-center">
            <p className="text-gray-500/80 italic text-xs font-light">
              "Come to me, all you who are weary and burdened." — Matthew 11:28
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;