import React, { useEffect, useState } from 'react';
import { User, Mail, CheckCircle, LogOut, Calendar, AlertCircle, Loader, RefreshCw, Shield, Crown, Sparkles } from 'lucide-react';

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
      
      const token = localStorage.getItem('authToken');
      if (!token) {
        throw new Error('No authentication token found');
      }

      // Try to get from API first - using your backend endpoint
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
          window.location.href = '/';
          return;
        }
        throw new Error(`Failed to fetch user data: ${response.statusText}`);
      }

      const userData = await response.json();
      
      // Ensure the data has the right structure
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
      
      // Fall back to cached data if available (important for demo mode)
      const cachedUserData = localStorage.getItem('currentUser');
      if (cachedUserData) {
        try {
          const parsedUserData = JSON.parse(cachedUserData);
          setCurrentUser(parsedUserData);
          
          // Only show error if this isn't demo mode
          if (!parsedUserData.id?.startsWith('demo-user')) {
            setError('Using cached data - some information may be outdated');
          }
        } catch (parseError) {
          console.error('Error parsing cached user data:', parseError);
          setError('Failed to load user data');
        }
      } else {
        setError('No user data found. Please login again.');
        // Redirect to login if no cached data
        setTimeout(() => {
          window.location.href = '/';
        }, 2000);
      }
    } finally {
      setLoading(false);
    }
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
      window.location.href = '/';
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-100 to-amber-200 flex items-center justify-center py-12 px-6">
        <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-3xl p-8 shadow-2xl border border-amber-300/50 w-full max-w-md text-center relative overflow-hidden">
          <Sparkles className="absolute top-6 right-6 w-6 h-6 text-amber-200/60 animate-pulse" />
          <Loader className="w-12 h-12 text-white mx-auto mb-6 animate-spin" />
          <h2 className="text-2xl font-bold text-white mb-2">Loading Profile</h2>
          <p className="text-amber-100">Please wait while we fetch your data...</p>
        </div>
      </div>
    );
  }

  if (error && !currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-pink-50 to-rose-50 flex items-center justify-center py-12 px-6">
        <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md text-center border border-red-200">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-6" />
          <h2 className="text-2xl font-semibold text-red-800 mb-4">Unable to Load Profile</h2>
          <p className="text-gray-600 mb-8">{error}</p>
          <div className="space-y-4">
            <button
              onClick={fetchCurrentUser}
              className="w-full bg-blue-600 text-white py-3 px-6 rounded-xl hover:bg-blue-700 transition-all duration-300 font-medium flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-5 h-5" />
              Try Again
            </button>
            <button
              onClick={handleLogout}
              className="w-full bg-gray-600 text-white py-3 px-6 rounded-xl hover:bg-gray-700 transition-all duration-300 font-medium flex items-center justify-center gap-2"
            >
              <LogOut className="w-5 h-5" />
              Back to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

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
          
          {/* Warning Message for cached data */}
          {error && currentUser && (
            <div className="mb-6 p-4 bg-yellow-500/20 backdrop-blur-sm border border-yellow-400/30 rounded-xl">
              <div className="flex items-center gap-2 text-yellow-100">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <span className="text-sm font-medium">{error}</span>
              </div>
            </div>
          )}
          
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
              Profile
            </h1>
            <p className="text-amber-100 font-medium text-xl mb-2">
              {currentUser?.username} 🎉
            </p>
            <p className="text-orange-200 text-sm">
              Welcome to your profile dashboard
            </p>
          </div>

          {/* Profile Information Card */}
          <div className="bg-white/15 backdrop-blur-md rounded-2xl p-6 mb-8 border border-white/20 shadow-inner">
            <div className="flex items-center gap-3 mb-6">
              <Shield className="w-6 h-6 text-white" />
              <h3 className="font-bold text-white text-xl">Profile Information</h3>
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
                    <p className="text-amber-200 text-sm font-medium">Email</p>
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
                      <p className="text-amber-200 text-sm font-medium">Member since</p>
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
              disabled={loading}
              className="w-full bg-white/20 backdrop-blur-sm text-white py-4 px-6 rounded-xl hover:bg-white/30 transition-all duration-300 font-bold text-lg border border-white/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              <RefreshCw className={`w-6 h-6 ${loading ? 'animate-spin' : ''}`} />
              {loading ? 'Refreshing...' : 'Refresh Profile'}
            </button>
            
            <button
              onClick={handleLogout}
              className="w-full bg-red-500/80 backdrop-blur-sm text-white py-4 px-6 rounded-xl hover:bg-red-600/90 transition-all duration-300 font-bold text-lg border border-red-400/30 flex items-center justify-center gap-3 shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              <LogOut className="w-6 h-6" />
              Logout
            </button>
          </div>

          {/* Debug Info (only in demo mode) */}
          {currentUser?.id?.startsWith('demo-user') && (
            <div className="mt-6 p-4 bg-blue-500/20 backdrop-blur-sm rounded-xl border border-blue-400/30">
              <p className="text-blue-100 text-sm text-center">
                🔧 Demo Mode - User data stored in memory
              </p>
            </div>
          )}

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

export default Profile;