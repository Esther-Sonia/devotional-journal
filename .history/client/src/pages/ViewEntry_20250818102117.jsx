import { BookOpen, Heart, Send, Calendar, ArrowLeft } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ViewEntry() {
  const navigate = useNavigate();
  const [entry, setEntry] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Try to get the current entry from localStorage first (for immediate viewing after creation)
    const currentEntry = localStorage.getItem('currentEntry');
    if (currentEntry) {
      const parsedEntry = JSON.parse(currentEntry);
      console.log('Entry from localStorage:', parsedEntry);
      setEntry(parsedEntry);
      setIsLoading(false);
      return;
    }

    // If no current entry, fetch the latest entry from API
    fetchLatestEntry();
  }, []);

  const fetchLatestEntry = async () => {
    try {
      console.log('Fetching latest entry from API...');
      const response = await fetch('http://127.0.0.1:8000/devotionals/', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          // Add authorization header if needed
          // 'Authorization': `Bearer ${token}`,
        }
      });const response = await fetch('http://127.0.0.1:8000/devotionals/', {
  headers: {
    'Authorization': 'Bearer YOUR_TOKEN_HERE',
    // or
    'Authorization': 'Token YOUR_TOKEN_HERE',
  }
});

      console.log('API Response status:', response.status);
      
      if (response.ok) {
        const entries = await response.json();
        console.log('Fetched entries:', entries);
        
        if (entries && entries.length > 0) {
          // Get the latest entry (assuming they're sorted by creation date)
          const latestEntry = entries[entries.length - 1];
          console.log('Latest entry:', latestEntry);
          
          // Debug the field values
          console.log('scripture_verse:', latestEntry.scripture_verse);
          console.log('verse:', latestEntry.verse);
          console.log('reflection:', latestEntry.reflection);
          console.log('prayer:', latestEntry.prayer);
          
          setEntry({
            id: latestEntry.id,
            scripture: latestEntry.scripture_verse || latestEntry.verse || 'Field missing in API response',
            reflection: latestEntry.reflection || 'No reflection provided',
            prayer: latestEntry.prayer || 'No prayer provided',
            date: new Date(latestEntry.created_at).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })
          });
        } else {
          console.log('No entries found in response');
        }
      } else {
        console.error('API response not ok:', response.statusText);
        const errorText = await response.text();
        console.error('Error response:', errorText);
      }
    } catch (error) {
      console.error('Error fetching entry:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    // Clear current entry from localStorage when navigating back
    localStorage.removeItem('currentEntry');
    navigate('/dashboard');
  };

  // Add refresh function to manually fetch latest entry
  const handleRefresh = () => {
    setIsLoading(true);
    localStorage.removeItem('currentEntry');
    fetchLatestEntry();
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
                  "{entry.scripture || 'No scripture provided'}"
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
                <p className="text-gray-700 leading-relaxed">
                  {entry.reflection || 'No reflection provided'}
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
                <p className="text-gray-700 leading-relaxed">
                  {entry.prayer || 'No prayer provided'}
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-8 flex flex-col sm:flex-row gap-4">
            <button className="group flex-1 bg-gradient-to-r from-amber-500 to-orange-500 text-white py-3 px-6 rounded-2xl font-medium shadow-lg hover:shadow-amber-200/50 transition-all duration-300 transform hover:scale-105">
              <span className="flex items-center justify-center">
                Edit Entry
                <BookOpen className="ml-2 w-4 h-4 group-hover:rotate-12 transition-transform duration-300" />
              </span>
            </button>
            <button 
              onClick={handleRefresh}
              className="group flex-1 bg-white/80 text-gray-700 py-3 px-6 rounded-2xl font-medium shadow-lg border border-gray-200 hover:bg-gray-50 transition-all duration-300">
              <span className="flex items-center justify-center">
                Refresh Latest
                <Send className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
              </span>
            </button>
          </div>

          {/* Debug Info (remove in production) */}
          {entry && (
            <div className="mt-6 p-4 bg-gray-100 rounded-lg text-xs text-gray-600">
              <strong>Debug Info:</strong> Entry ID: {entry.id} | Date: {entry.date}
            </div>
          )}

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