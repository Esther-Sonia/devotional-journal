import React, { useEffect, useState } from 'react';
import { User, Mail, CheckCircle, LogOut, Calendar, AlertCircle, Loader, RefreshCw, Sparkles, Shield, Crown } from 'lucide-react';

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

      const response = await fetch('/api/auth/me', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          // Token expired or invalid
          localStorage.removeItem('authToken');
          localStorage.removeItem('currentUser');
          window.location.href = '/';
          return;
        }
        throw new Error(`Failed to fetch user data: ${response.statusText}`);
      }

      const userData = await response.json();
      setCurrentUser(userData);
      
      // Update localStorage with fresh data
      localStorage.setItem('currentUser', JSON.stringify(userData));
      
    } catch (err) {
      console.error('Error fetching user data:', err);
      setError(err.message);
      
      // If there's an error, try to use cached data as fallback
      const cachedUserData = localStorage.getItem('currentUser');
      if (cachedUserData) {
        try {
          setCurrentUser(JSON.parse(cachedUserData));
          setError(null); // Don't show error message when using cached data
        } catch (parseError) {
          console.error('Error parsing cached user data:', parseError);
          setError('Failed to load user data');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem('authToken');
      if (token) {
        // Call logout endpoint
        await fetch('/api/auth/logout', {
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
      // Clear local storage regardless of API call success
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
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 via-orange-100 to-amber-200">
        <div className="bg-gradient-to-br from-amber-500 to-orange-600 p-8 rounded-3xl shadow-2xl w-full max-w-md text-center border border-amber-300">
          <div className="relative">
            <Loader className="w-12 h-12 text-white mx-auto mb-4 animate-spin" />
            <Sparkles className="w-6 h-6 text-amber-200 absolute -top-2 -right-2 animate-pulse" />
          </div>
          <p className="text-white font-medium text-lg">Loading your profile...</p>
          <p className="text-amber-100 text-sm mt-2">Getting your latest information</p>
        </div>
      </div>
    );
  }

  if (error && !currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 via-pink-50 to-rose-50">
        <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md text-center">
          <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-red-800 mb-2">Unable to Load Profile</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <div className="space-y-3">
            <button
              onClick={fetchCurrentUser}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-xl hover:bg-blue-700 transition"
            >
              Try Again
            </button>
            <button
              onClick={handleLogout}
              className="w-full bg-gray-600 text-white py-2 px-4 rounded-xl hover:bg-gray-700 transition"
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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md">
        {error && (
          <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-center gap-2 text-yellow-800">
              <AlertCircle className="w-4 h-4" />
              <span className="text-sm">{error}</span>
            </div>
          </div>
        )}
        
        <div className="text-center mb-6">
          <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
          <h1 className="text-2xl font-semibold mb-2">
            Welcome, {currentUser?.username} 🎉
          </h1>
          <p className="text-gray-600">Glad to have you back!</p>
        </div>

        <div className="space-y-4 mb-6">
          <div className="p-4 bg-gray-50 rounded-xl">
            <h3 className="font-medium text-gray-800 mb-3">Profile Information</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <User className="w-5 h-5 text-green-600 flex-shrink-0" />
                <div>
                  <p className="font-medium text-gray-800">{currentUser?.username}</p>
                  <p className="text-sm text-gray-500">Username</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-blue-600 flex-shrink-0" />
                <div>
                  <p className="font-medium text-gray-800">{currentUser?.email}</p>
                  <p className="text-sm text-gray-500">Email</p>
                </div>
              </div>
              
              {currentUser?.created_at && (
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-purple-600 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-gray-800">
                      {formatDate(currentUser.created_at)}
                    </p>
                    <p className="text-sm text-gray-500">Member since</p>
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
            className="w-full bg-green-600 text-white py-2 px-4 rounded-xl hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Refreshing...' : 'Refresh Profile'}
          </button>
          
          <button
            onClick={handleLogout}
            className="w-full bg-gray-600 text-white py-2 px-4 rounded-xl hover:bg-gray-700 transition"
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