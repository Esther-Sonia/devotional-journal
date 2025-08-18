import { BookOpen, Heart, Send, Calendar, ArrowLeft, Edit, Trash2, RefreshCw } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ViewEntry() {
  const navigate = useNavigate();
  const [entry, setEntry] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Get auth token from localStorage (adjust based on your auth implementation)
  const getAuthToken = () => {
    return localStorage.getItem('authToken') || localStorage.getItem('token') || localStorage.getItem('access_token');
  };

  // Get auth headers
  const getAuthHeaders = () => {
    const token = getAuthToken();
    if (!token) return {};
    
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    };
  };

  useEffect(() => {
    // Try to get the current entry from localStorage first (for immediate viewing after creation)
    const currentEntry = localStorage.getItem('currentEntry');
    if (currentEntry) {
      try {
        const parsedEntry = JSON.parse(currentEntry);
        console.log('Entry from localStorage:', parsedEntry);
        setEntry(parsedEntry);
        setIsLoading(false);
        return;
      } catch (error) {
        console.error('Error parsing localStorage entry:', error);
        localStorage.removeItem('currentEntry'); // Clean up invalid data
      }
    }

    // If no current entry, fetch the latest entry from API
    fetchLatestEntry();
  }, []);

  const fetchLatestEntry = async () => {
    try {
      setError(null);
      console.log('Fetching latest entry from API...');
      
      const authHeaders = getAuthHeaders();
      if (!authHeaders.Authorization) {
        throw new Error('No authentication token found. Please login again.');
      }

      const response = await fetch('http://127.0.0.1:8000/devotionals/', {
        headers: authHeaders
      });

      console.log('API Response status:', response.status);
      
      if (response.ok) {
        const entries = await response.json();
        console.log('Fetched entries:', entries);
        
        if (entries && entries.length > 0) {
          // Get the latest entry (assuming they're sorted by creation date)
          const latestEntry = entries[entries.length - 1];
          console.log('Latest entry:', latestEntry);
          
          const processedEntry = {
            id: latestEntry.id,
            scripture: latestEntry.scripture_verse || latestEntry.verse || 'No scripture provided',
            reflection: latestEntry.reflection || 'No reflection provided',
            prayer: latestEntry.prayer || 'No prayer provided',
            date: new Date(latestEntry.created_at).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            }),
            created_at: latestEntry.created_at
          };
          
          setEntry(processedEntry);
          // Store the entry for consistency
          localStorage.setItem('currentEntry', JSON.stringify(processedEntry));
        } else {
          console.log('No entries found in response');
          setEntry(null);
        }
      } else if (response.status === 401) {
        throw new Error('Authentication failed. Please login again.');
      } else {
        const errorText = await response.text();
        throw new Error(`Failed to fetch entries: ${response.statusText}`);
      }
    } catch (error) {
      console.error('Error fetching entry:', error);
      setError(error.message);
      
      // If auth error, redirect to login
      if (error.message.includes('Authentication') || error.message.includes('login')) {
        navigate('/login');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    // Don't clear current entry when navigating back - keep it for consistency
    navigate('/dashboard');
  };

  const handleRefresh = () => {
    setIsLoading(true);
    setError(null);
    // Clear localStorage entry so we fetch fresh data
    localStorage.removeItem('currentEntry');
    fetchLatestEntry();
  };

  const handleEdit = () => {
    if (entry) {
      // Store the entry data for editing
      localStorage.setItem('editEntry', JSON.stringify(entry));
      navigate(`/edit/${entry.id}`);
    }
  };

  const handleDelete = async () => {
    if (!entry || !entry.id) return;
    
    const confirmDelete = window.confirm('Are you sure you want to delete this entry? This action cannot be undone.');
    if (!confirmDelete) return;

    setIsDeleting(true);
    try {
      const authHeaders = getAuthHeaders();
      if (!authHeaders.Authorization) {
        throw new Error('No authentication token found. Please login again.');
      }

      const response = await fetch(`http://127.0.0.1:8000/devotionals/${entry.id}/`, {
        method: 'DELETE',
        headers: authHeaders
      });

      if (response.ok || response.status === 204) {
        console.log('Entry deleted successfully');
        // Clear the deleted entry from localStorage
        localStorage.removeItem('currentEntry');
        localStorage.removeItem('editEntry');
        
        // Navigate back to dashboard or show success message
        navigate('/dashboard');
      } else if (response.status === 401) {
        throw new Error('Authentication failed. Please login again.');
      } else if (response.status === 404) {
        throw new Error('Entry not found or already deleted.');
      } else {
        const errorText = await response.text();
        throw new Error(`Failed to delete entry: ${response.statusText}`);
      }
    } catch (error) {
      console.error('Error deleting entry:', error);
      alert(`Error deleting entry: ${error.message}`);
      
      // If auth error, redirect to login
      if (error.message.includes('Authentication') || error.message.includes('login')) {
        navigate('/login');
      }
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 flex items-center justify-center">
        <div className="text-center">
          <BookOpen className="w-12 h-12 text-amber-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600 font-light">Loading your sacred entry...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto">
          <BookOpen className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-light text-gray-700 mb-2">Error Loading Entry</h2>
          <p className="text-red-600 mb-6">{error}</p>
          <div className="space-y-3">
            <button 
              onClick={handleRefresh}
              className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-6 py-3 rounded-2xl font-medium hover:shadow-lg transition-all duration-300 block w-full"
            >
              Try Again
            </button>
            <button 
              onClick={() => navigate('/dashboard')}
              className="bg-white/80 text-gray-700 px-6 py-3 rounded-2xl font-medium border border-gray-200 hover:bg-gray-50 transition-all duration-300 block w-full"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!entry) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 flex items-center justify-center">
        <div className="text-center">
          <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-light text-gray-700 mb-2">No Entries Found</h2>
          <p className="text-gray-600 mb-6">Start your spiritual journey by creating your first entry.</p>
          <div className="space-y-3">
            <button 
              onClick={() => navigate('/new')}
              className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-6 py-3 rounded-2xl font-medium hover:shadow-lg transition-all duration-300 block w-full"
            >
              Create New Entry
            </button>
            <button 
              onClick={handleRefresh}
              className="bg-white/80 text-gray-700 px-6 py-3 rounded-2xl font-medium border border-gray-200 hover:bg-gray-50 transition-all duration-300 block w-full"
            >
              Refresh
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 py-12 px-6">
      {/* Decorative Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-32 left-20 w-20 h-20 bg-gradient-to-br from-amber-200/20 to-orange-200/20 rounded-full blur-xl"></div>
        <div className="absolute bottom-40 right-20 w-16 h-16 bg-gradient-to-br from-rose-200/20 to-pink-200/20 rounded-full blur-xl"></div>
      </div>

      <div className="relative max-w-3xl mx-auto">
        {/* Back Button */}
        <button onClick={handleBack} className="group mb-6 flex items-center text-gray-600 hover:text-amber-700 transition-colors duration-300">
          <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform duration-300" />
          <span className="font-medium">Back to Entries</span>
        </button>

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-white to-amber-50 rounded-full shadow-xl border border-amber-100 mb-4">
            <BookOpen className="w-8 h-8 text-amber-600" />
          </div>
          <h1 className="text-4xl font-light text-gray-800 mb-2">
            Sacred <span className="font-medium text-amber-700">Entry</span>
          </h1>
          <div className="flex items-center justify-center text-gray-600/80 font-light">
            <Calendar className="w-4 h-4 mr-2" />
            {entry.date}
          </div>
        </div>

        {/* Entry Container */}
        <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-white/50">
          <div className="space-y-8">
            {/* Scripture Section */}
            <div className="group">
              <div className="flex items-center mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-amber-100 to-amber-200 rounded-full flex items-center justify-center mr-4">
                  <BookOpen className="w-5 h-5 text-amber-700" />
                </div>
                <h2 className="text-2xl font-semibold text-gray-800">Scripture</h2>
              </div>
              <div className="bg-gradient-to-r from-amber-50 to-orange-50 p-6 rounded-2xl border border-amber-100">
                <p className="text-xl font-medium text-amber-800 text-center italic">
                  "{entry.scripture}"
                </p>
              </div>
            </div>

            {/* Reflection Section */}
            <div className="group">
              <div className="flex items-center mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-rose-100 to-rose-200 rounded-full flex items-center justify-center mr-4">
                  <Heart className="w-5 h-5 text-rose-700" />
                </div>
                <h2 className="text-2xl font-semibold text-gray-800">Reflection</h2>
              </div>
              <div className="bg-gradient-to-r from-rose-50 to-pink-50 p-6 rounded-2xl border border-rose-100">
                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {entry.reflection}
                </p>
              </div>
            </div>

            {/* Prayer Section */}
            <div className="group">
              <div className="flex items-center mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-orange-100 to-orange-200 rounded-full flex items-center justify-center mr-4">
                  <Send className="w-5 h-5 text-orange-700" />
                </div>
                <h2 className="text-2xl font-semibold text-gray-800">Prayer</h2>
              </div>
              <div className="bg-gradient-to-r from-orange-50 to-amber-50 p-6 rounded-2xl border border-orange-100">
                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {entry.prayer}
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button 
              onClick={handleEdit}
              className="group bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 px-6 rounded-2xl font-medium shadow-lg hover:shadow-blue-200/50 transition-all duration-300 transform hover:scale-105"
            >
              <span className="flex items-center justify-center">
                <Edit className="mr-2 w-4 h-4 group-hover:rotate-12 transition-transform duration-300" />
                Edit Entry
              </span>
            </button>
            
            <button 
              onClick={handleRefresh}
              disabled={isLoading}
              className="group bg-white/80 text-gray-700 py-3 px-6 rounded-2xl font-medium shadow-lg border border-gray-200 hover:bg-gray-50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="flex items-center justify-center">
                <RefreshCw className={`mr-2 w-4 h-4 transition-transform duration-300 ${isLoading ? 'animate-spin' : 'group-hover:rotate-180'}`} />
                Refresh
              </span>
            </button>

            <button 
              onClick={handleDelete}
              disabled={isDeleting}
              className="group bg-gradient-to-r from-red-500 to-red-600 text-white py-3 px-6 rounded-2xl font-medium shadow-lg hover:shadow-red-200/50 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="flex items-center justify-center">
                <Trash2 className={`mr-2 w-4 h-4 transition-transform duration-300 ${isDeleting ? 'animate-pulse' : 'group-hover:shake'}`} />
                {isDeleting ? 'Deleting...' : 'Delete Entry'}
              </span>
            </button>
          </div>

          {/* Inspirational Quote */}
          <div className="mt-8 text-center">
            <p className="text-gray-500/80 italic text-sm font-light">
              "Your word is a lamp for my feet, a light on my path." — Psalm 119:105
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}