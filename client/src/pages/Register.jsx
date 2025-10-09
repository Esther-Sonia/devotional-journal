import React, { useState, useEffect } from 'react';
import { User, Mail, Lock, Eye, EyeOff, UserPlus, LogIn, CheckCircle, LogOut, Calendar, AlertCircle, Loader, RefreshCw, Sparkles, Shield, Crown, Heart } from 'lucide-react';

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
  const [profileLoading, setProfileLoading] = useState(false);
  const [step, setStep] = useState(1);

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    const userData = localStorage.getItem('currentUser');
    if (token && userData) {
      try {
        const parsedUser = JSON.parse(userData);
        setCurrentUser(parsedUser);
        setIsLoggedIn(true);
      } catch (error) {
        console.error('Error parsing user data:', error);
        localStorage.removeItem('authToken');
        localStorage.removeItem('currentUser');
      }
    }
  }, []);

  const fetchCurrentUser = async () => {
    try {
      setProfileLoading(true);
      
      const token = localStorage.getItem('authToken');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch('http://127.0.0.1:8000/auth/me', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem('authToken');
          localStorage.removeItem('currentUser');
          setIsLoggedIn(false);
          setCurrentUser(null);
          return;
        }
        throw new Error(`Failed to fetch user data: ${response.statusText}`);
      }

      const userData = await response.json();
      
      const completeUserData = {
        ...userData,
        created_at: userData.created_at || new Date().toISOString(),
        last_login: userData.last_login || new Date().toISOString(),
        is_active: userData.is_active !== undefined ? userData.is_active : true
      };
      
      setCurrentUser(completeUserData);
      localStorage.setItem('currentUser', JSON.stringify(completeUserData));
      
    } catch (err) {
      console.error('Error fetching user data:', err);
      
      const cachedUserData = localStorage.getItem('currentUser');
      if (cachedUserData) {
        try {
          setCurrentUser(JSON.parse(cachedUserData));
        } catch (parseError) {
          console.error('Error parsing cached user data:', parseError);
        }
      }
    } finally {
      setProfileLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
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

  const createDemoUser = (isRegistering = false) => {
    const currentDate = new Date().toISOString();
    const userData = {
      id: 'demo-user-' + Date.now(),
      username: isRegistering ? formData.username : (formData.email.split('@')[0] || 'user'),
      email: formData.email,
      created_at: currentDate,
      last_login: currentDate,
      is_active: true
    };

    const token = 'demo-token-' + Date.now();
    
    localStorage.setItem('currentUser', JSON.stringify(userData));
    localStorage.setItem('authToken', token);
    
    return userData;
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
        ? { username: formData.email, password: formData.password } 
        : { 
            username: formData.username, 
            email: formData.email, 
            password: formData.password 
          };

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

      const responseData = await response.json();

      if (isLogin) {
        // Handle login response
        const completeUserData = {
          ...responseData.user,
          created_at: responseData.user.created_at || new Date().toISOString(),
          last_login: new Date().toISOString(),
          is_active: true
        };

        localStorage.setItem('currentUser', JSON.stringify(completeUserData));
        localStorage.setItem('authToken', responseData.access_token);

        setSuccess('Login successful! Redirecting...');
        
        // Redirect to home page after successful login
        setTimeout(() => {
          window.location.href = '/';
        }, 1000);
        
      } else {
        // Handle registration response
        setSuccess('Registration successful! Please sign in.');
        
        setIsLogin(true);
        
        setFormData({
          username: '',
          email: formData.email,
          password: '',
          confirmPassword: ''
        });
      }

    } catch (error) {
      console.error('Auth Error:', error);

      // Demo mode fallback
      if (error.message.includes('Server error') || error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
        if (isLogin) {
          // Demo login
          const userData = createDemoUser(false);
          setCurrentUser(userData);
          setIsLoggedIn(true);
          setSuccess('Login successful! (Demo mode) Redirecting...');
          
          // Redirect to home page in demo mode
          setTimeout(() => {
            window.location.href = '/';
          }, 1000);
          
        } else {
          // Demo registration
          setSuccess('Registration successful! (Demo mode) Please sign in.');
          setIsLogin(true);
          setFormData({
            username: '',
            email: formData.email,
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
    setStep(1);
    setFormData({
      username: '',
      email: '',
      password: '',
      confirmPassword: ''
    });
  };

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem('authToken');
      if (token && !token.startsWith('demo-token')) {
        await fetch('http://127.0.0.1:8000/auth/logout', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
      }
    } catch (error) {
      console.error('Error during logout:', error);
    } finally {
      localStorage.removeItem('currentUser');
      localStorage.removeItem('authToken');
      setCurrentUser(null);
      setIsLoggedIn(false);
      setIsLogin(false);
      setStep(1);
      setSuccess('');
      setError('');
      setFormData({
        username: '',
        email: '',
        password: '',
        confirmPassword: ''
      });
    }
  };

  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch (error) {
      return 'Invalid date';
    }
  };

  if (isLoggedIn && currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-100 to-amber-200 flex items-center justify-center py-12 px-6 relative overflow-hidden">
        {/* Decorative Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-br from-amber-300/30 to-orange-300/30 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 right-10 w-24 h-24 bg-gradient-to-br from-orange-300/30 to-amber-300/30 rounded-full blur-2xl animate-pulse delay-1000"></div>
          <div className="absolute top-1/2 left-1/4 w-16 h-16 bg-gradient-to-br from-amber-200/20 to-orange-200/20 rounded-full blur-xl animate-pulse delay-500"></div>
        </div>

        <div className="relative w-full max-w-lg">
          <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-3xl p-8 shadow-2xl border border-amber-300/50 relative overflow-hidden">
            {/* Decorative sparkles */}
            <Sparkles className="absolute top-6 right-6 w-6 h-6 text-amber-200/60 animate-pulse" />
            <Crown className="absolute top-6 left-6 w-6 h-6 text-orange-200/60" />
            
            {/* Profile Header */}
            <div className="text-center mb-8">
              <div className="relative inline-block mb-6">
                <div className="w-24 h-24 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border-4 border-white/30 shadow-xl">
                  <User className="w-12 h-12 text-white" />
                </div>
                <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-green-400 rounded-full border-3 border-white flex items-center justify-center shadow-lg">
                  <CheckCircle className="w-4 h-4 text-white" />
                </div>
              </div>
              <h1 className="text-4xl font-bold text-white mb-3 tracking-wide">
                Welcome Back!
              </h1>
              <p className="text-amber-100 font-medium text-xl mb-2">
                {currentUser?.username}
              </p>
              <p className="text-orange-200 text-sm">
                Glad to have you here ✨
              </p>
            </div>

            {/* Profile Information Card */}
            <div className="bg-white/15 backdrop-blur-md rounded-2xl p-6 mb-8 border border-white/20 shadow-inner">
              <div className="flex items-center gap-3 mb-6">
                <Shield className="w-6 h-6 text-white" />
                <h3 className="font-bold text-white text-xl">Profile Details</h3>
              </div>
              
              <div className="space-y-5">
                <div className="group hover:bg-white/10 p-4 rounded-xl transition-all duration-300">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <User className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-white text-lg">{currentUser?.username || 'N/A'}</p>
                      <p className="text-amber-200 text-sm font-medium">Username</p>
                    </div>
                  </div>
                </div>
                
                <div className="group hover:bg-white/10 p-4 rounded-xl transition-all duration-300">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <Mail className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-white text-lg break-all">{currentUser?.email || 'N/A'}</p>
                      <p className="text-amber-200 text-sm font-medium">Email Address</p>
                    </div>
                  </div>
                </div>
                
                {currentUser?.created_at && (
                  <div className="group hover:bg-white/10 p-4 rounded-xl transition-all duration-300">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                        <Calendar className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <p className="font-bold text-white text-lg">
                          {formatDate(currentUser.created_at)}
                        </p>
                        <p className="text-amber-200 text-sm font-medium">Member Since</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-4">
              <button
                onClick={fetchCurrentUser}
                disabled={profileLoading}
                className="w-full bg-white/20 backdrop-blur-sm text-white py-4 px-6 rounded-xl hover:bg-white/30 transition-all duration-300 font-bold text-lg border border-white/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                <RefreshCw className={`w-6 h-6 ${profileLoading ? 'animate-spin' : ''}`} />
                {profileLoading ? 'Refreshing...' : 'Refresh Profile'}
              </button>
              
              <button
                onClick={() => window.location.href = '/'}
                className="w-full bg-gradient-to-r from-emerald-500 to-green-600 text-white py-4 px-6 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-3"
              >
                <Heart className="w-6 h-6" />
                Go to Home
              </button>
              
              <button
                onClick={handleLogout}
                className="w-full bg-red-500/80 backdrop-blur-sm text-white py-4 px-6 rounded-xl hover:bg-red-600/90 transition-all duration-300 font-bold text-lg border border-red-400/30 flex items-center justify-center gap-3 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                <LogOut className="w-6 h-6" />
                Logout
              </button>
            </div>

            {/* Inspirational Quote */}
            <div className="mt-8 text-center">
              <p className="text-amber-100/80 italic text-sm font-light">
                "Be still and know that I am God." — Psalm 46:10
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-100 to-amber-200 flex items-center justify-center py-12 px-6 relative overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-br from-amber-300/20 to-orange-300/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-24 h-24 bg-gradient-to-br from-orange-300/20 to-amber-300/20 rounded-full blur-2xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/3 right-1/4 w-16 h-16 bg-gradient-to-br from-amber-200/15 to-orange-200/15 rounded-full blur-xl animate-pulse delay-500"></div>
      </div>

      <div className="relative w-full max-w-md">
        {/* Form Container */}
        <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-3xl p-8 shadow-2xl border border-amber-300/50 relative overflow-hidden">
          {/* Decorative sparkles */}
          <Sparkles className="absolute top-6 right-6 w-6 h-6 text-amber-200/60 animate-pulse" />
          
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full shadow-xl border-2 border-white/30 mb-6">
              {isLogin ? <LogIn className="w-10 h-10 text-white" /> : <UserPlus className="w-10 h-10 text-white" />}
            </div>
            <h1 className="text-4xl font-bold text-white mb-3 tracking-wide">
              {isLogin ? 'Welcome Back' : 'Join Us'}
            </h1>
            <p className="text-amber-100 font-medium text-lg">
              {isLogin ? 'Sign in to continue your journey' : 'Start your spiritual journey today'}
            </p>
          </div>

          {/* Messages */}
          {error && (
            <div className="mb-6 p-4 bg-red-500/20 backdrop-blur-sm border border-red-400/30 rounded-xl text-white">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <span className="font-medium">{error}</span>
              </div>
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 bg-green-500/20 backdrop-blur-sm border border-green-400/30 rounded-xl text-white">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 flex-shrink-0" />
                <span className="font-medium">{success}</span>
              </div>
            </div>
          )}

          {/* Form */}
          <div className="space-y-6">
            {/* For Login: Show all fields on one page */}
            {isLogin ? (
              <>
                {/* Email Field */}
                <div className="group">
                  <label className="text-sm font-bold text-white mb-3 flex items-center">
                    <Mail className="w-5 h-5 mr-2 text-amber-200" />
                    Email or Username
                  </label>
                  <input
                    type="text"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="Enter your email or username"
                    className="w-full p-4 bg-white/20 backdrop-blur-sm border-2 border-white/30 rounded-xl focus:ring-2 focus:ring-white/50 focus:border-white/50 transition-all duration-300 text-white placeholder-amber-200/70 font-medium"
                    disabled={isLoading}
                    required
                  />
                </div>

                {/* Password Field */}
                <div className="group">
                  <label className="text-sm font-bold text-white mb-3 flex items-center">
                    <Lock className="w-5 h-5 mr-2 text-amber-200" />
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      placeholder="Enter your password"
                      className="w-full p-4 pr-14 bg-white/20 backdrop-blur-sm border-2 border-white/30 rounded-xl focus:ring-2 focus:ring-white/50 focus:border-white/50 transition-all duration-300 text-white placeholder-amber-200/70 font-medium"
                      disabled={isLoading}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 text-amber-200 hover:text-white transition-colors p-1"
                      disabled={isLoading}
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* Submit Button for Login */}
                <button
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className="w-full group relative overflow-hidden bg-white/20 backdrop-blur-sm text-white py-4 px-8 rounded-xl font-bold text-xl shadow-xl hover:bg-white/30 transition-all duration-500 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 border-2 border-white/40"
                >
                  <span className="relative flex items-center justify-center gap-3">
                    {isLoading ? (
                      <>
                        <Loader className="w-6 h-6 animate-spin" />
                        Signing In...
                      </>
                    ) : (
                      <>
                        Sign In
                        <LogIn className="w-6 h-6" />
                      </>
                    )}
                  </span>
                </button>
              </>
            ) : (
              <>
                {/* For Registration: Two-step process */}
                {/* Step 1: Username and Email */}
                {step === 1 && (
                  <>
                    {/* Username Field */}
                    <div className="group">
                      <label className="text-sm font-bold text-white mb-3 flex items-center">
                        <User className="w-5 h-5 mr-2 text-amber-200" />
                        Username
                      </label>
                      <input
                        type="text"
                        name="username"
                        value={formData.username}
                        onChange={handleInputChange}
                        placeholder="Choose your username"
                        className="w-full p-4 bg-white/20 backdrop-blur-sm border-2 border-white/30 rounded-xl focus:ring-2 focus:ring-white/50 focus:border-white/50 transition-all duration-300 text-white placeholder-amber-200/70 font-medium"
                        disabled={isLoading}
                        required
                      />
                    </div>

                    {/* Email Field */}
                    <div className="group">
                      <label className="text-sm font-bold text-white mb-3 flex items-center">
                        <Mail className="w-5 h-5 mr-2 text-amber-200" />
                        Email Address
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="Enter your email address"
                        className="w-full p-4 bg-white/20 backdrop-blur-sm border-2 border-white/30 rounded-xl focus:ring-2 focus:ring-white/50 focus:border-white/50 transition-all duration-300 text-white placeholder-amber-200/70 font-medium"
                        disabled={isLoading}
                        required
                      />
                    </div>
                  </>
                )}

                {/* Step 2: Password fields */}
                {step === 2 && (
                  <>
                    {/* Password Field */}
                    <div className="group">
                      <label className="text-sm font-bold text-white mb-3 flex items-center">
                        <Lock className="w-5 h-5 mr-2 text-amber-200" />
                        Password
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          name="password"
                          value={formData.password}
                          onChange={handleInputChange}
                          placeholder="Enter your password"
                          className="w-full p-4 pr-14 bg-white/20 backdrop-blur-sm border-2 border-white/30 rounded-xl focus:ring-2 focus:ring-white/50 focus:border-white/50 transition-all duration-300 text-white placeholder-amber-200/70 font-medium"
                          disabled={isLoading}
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-4 top-1/2 transform -translate-y-1/2 text-amber-200 hover:text-white transition-colors p-1"
                          disabled={isLoading}
                        >
                          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>

                    {/* Confirm Password Field */}
                    <div className="group">
                      <label className="text-sm font-bold text-white mb-3 flex items-center">
                        <Lock className="w-5 h-5 mr-2 text-amber-200" />
                        Confirm Password
                      </label>
                      <div className="relative">
                        <input
                          type={showConfirmPassword ? "text" : "password"}
                          name="confirmPassword"
                          value={formData.confirmPassword}
                          onChange={handleInputChange}
                          placeholder="Confirm your password"
                          className="w-full p-4 pr-14 bg-white/20 backdrop-blur-sm border-2 border-white/30 rounded-xl focus:ring-2 focus:ring-white/50 focus:border-white/50 transition-all duration-300 text-white placeholder-amber-200/70 font-medium"
                          disabled={isLoading}
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-4 top-1/2 transform -translate-y-1/2 text-amber-200 hover:text-white transition-colors p-1"
                          disabled={isLoading}
                        >
                          {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>
                  </>
                )}

                {/* Navigation Buttons for Registration */}
                <div className="flex gap-4">
                  {step === 2 && (
                    <button
                      onClick={() => setStep(1)}
                      disabled={isLoading}
                      className="flex-1 bg-white/20 backdrop-blur-sm text-white py-4 px-8 rounded-xl font-bold text-xl shadow-xl hover:bg-white/30 transition-all duration-500 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed border-2 border-white/40"
                    >
                      Back
                    </button>
                  )}
                  
                  {step === 1 ? (
                    <button
                      onClick={() => setStep(2)}
                      disabled={isLoading}
                      className="flex-1 bg-white/20 backdrop-blur-sm text-white py-4 px-8 rounded-xl font-bold text-xl shadow-xl hover:bg-white/30 transition-all duration-500 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed border-2 border-white/40"
                    >
                      Next
                    </button>
                  ) : (
                    <button
                      onClick={handleSubmit}
                      disabled={isLoading}
                      className="flex-1 group relative overflow-hidden bg-white/20 backdrop-blur-sm text-white py-4 px-8 rounded-xl font-bold text-xl shadow-xl hover:bg-white/30 transition-all duration-500 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 border-2 border-white/40"
                    >
                      <span className="relative flex items-center justify-center gap-3">
                        {isLoading ? (
                          <>
                            <Loader className="w-6 h-6 animate-spin" />
                            Creating Account...
                          </>
                        ) : (
                          <>
                            Create Account
                            <UserPlus className="w-6 h-6" />
                          </>
                        )}
                      </span>
                    </button>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Toggle Mode */}
          <div className="mt-8 text-center">
            <p className="text-white font-medium">
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <button
                type="button"
                onClick={toggleMode}
                className="text-amber-200 hover:text-white font-bold transition-colors underline decoration-2 underline-offset-4"
                disabled={isLoading}
              >
                {isLogin ? 'Sign Up' : 'Sign In'}
              </button>
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Register;