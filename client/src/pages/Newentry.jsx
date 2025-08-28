import React, { useState } from 'react';
import { BookOpen, Heart, Send } from 'lucide-react';

function NewEntry() {
  const [formData, setFormData] = useState({
    scripture: '',
    reflection: '',
    prayer: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (error) setError('');
    if (success) setSuccess('');
  };

  const saveToLocalStorage = (entry) => {
    try {
      const existingEntries = JSON.parse(localStorage.getItem('devotionalEntries') || '[]');
      const newEntry = {
        ...entry,
        id: entry.id || Date.now(),
        created_at: entry.created_at || new Date().toISOString()
      };
      existingEntries.push(newEntry);
      localStorage.setItem('devotionalEntries', JSON.stringify(existingEntries));
      localStorage.setItem('currentEntry', JSON.stringify(newEntry));
      return newEntry;
    } catch (error) {
      console.error('Error saving to localStorage:', error);
      return null;
    }
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    
    setError('');
    setSuccess('');

    if (!formData.scripture.trim() || !formData.reflection.trim() || !formData.prayer.trim()) {
      setError('Please fill in all fields');
      return;
    }

    setIsLoading(true);
    
    try {
      const token = localStorage.getItem('authToken');
      const isValidToken = token && token !== 'demo-token' && !token.startsWith('demo-token');
      
      const headers = {
        'Content-Type': 'application/json',
      };
      
      if (isValidToken) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const endpoint = isValidToken 
        ? 'http://127.0.0.1:8000/devotionals/' 
        : 'http://127.0.0.1:8000/devotionals/anonymous';

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({
          scripture_verse: formData.scripture,
          reflection: formData.reflection,
          prayer: formData.prayer
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Server error: ${response.status}`);
      }

      const savedEntry = await response.json();
      console.log('API Response:', savedEntry);
      
      // Save to localStorage for immediate viewing
      const entryForStorage = {
        ...savedEntry,
        scripture_verse: savedEntry.scripture_verse || formData.scripture,
        reflection: savedEntry.reflection || formData.reflection,
        prayer: savedEntry.prayer || formData.prayer
      };
      
      saveToLocalStorage(entryForStorage);
      
      setSuccess('Sacred entry saved successfully!');
      
      setTimeout(() => {
        setFormData({
          scripture: '',
          reflection: '',
          prayer: ''
        });
        setSuccess('');
      }, 2000);
      
    } catch (error) {
      console.error('API Error:', error);
      
      // Create local entry with proper field names
      const localEntry = {
        id: Date.now(),
        scripture_verse: formData.scripture,
        reflection: formData.reflection,
        prayer: formData.prayer,
        created_at: new Date().toISOString(),
        user_id: null
      };
      
      const savedEntry = saveToLocalStorage(localEntry);
      
      if (savedEntry) {
        setSuccess('Sacred entry saved locally! (You can view it even without server connection)');
        
        setTimeout(() => {
          setFormData({
            scripture: '',
            reflection: '',
            prayer: ''
          });
          setSuccess('');
        }, 3000);
      } else {
        setError('Failed to save entry. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 py-12 px-6">
      {/* Decorative Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-32 left-20 w-20 h-20 bg-gradient-to-br from-amber-200/20 to-orange-200/20 rounded-full blur-xl"></div>
        <div className="absolute bottom-40 right-20 w-16 h-16 bg-gradient-to-br from-rose-200/20 to-pink-200/20 rounded-full blur-xl"></div>
      </div>

      <div className="relative max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-white to-amber-50 rounded-full shadow-xl border border-amber-100 mb-4">
            <BookOpen className="w-8 h-8 text-amber-600" />
          </div>
          <h1 className="text-4xl font-light text-gray-800 mb-2">
            New <span className="font-medium text-amber-700">Sacred Entry</span>
          </h1>
          <p className="text-gray-600/80 font-light">
            Create a meaningful record of your spiritual journey today
          </p>
        </div>

        {/* Form Container */}
        <form onSubmit={handleSubmit} className="bg-white/70 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-white/50">
          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
              {error}
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl text-green-700 text-sm">
              {success}
            </div>
          )}

          <div className="space-y-8">
            {/* Scripture Input */}
            <div className="group">
              <label className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                <BookOpen className="w-4 h-4 mr-2 text-amber-600" />
                Scripture Verse
              </label>
              <input
                type="text"
                name="scripture"
                value={formData.scripture}
                onChange={handleInputChange}
                placeholder="e.g., John 3:16 or Psalm 23:1"
                className="w-full p-4 bg-white/80 border border-amber-100 rounded-2xl focus:ring-2 focus:ring-amber-300 focus:border-amber-300 transition-all duration-300 text-gray-700 placeholder-gray-400 shadow-sm group-hover:shadow-md"
                disabled={isLoading}
                required
              />
            </div>

            {/* Reflection Textarea */}
            <div className="group">
              <label className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                <Heart className="w-4 h-4 mr-2 text-rose-600" />
                Your Reflection
              </label>
              <textarea
                name="reflection"
                value={formData.reflection}
                onChange={handleInputChange}
                placeholder="What is God speaking to your heart today? Share your thoughts, insights, and revelations..."
                className="w-full p-4 bg-white/80 border border-rose-100 rounded-2xl focus:ring-2 focus:ring-rose-300 focus:border-rose-300 transition-all duration-300 text-gray-700 placeholder-gray-400 shadow-sm group-hover:shadow-md resize-none"
                rows="6"
                disabled={isLoading}
                required
              />
            </div>

            {/* Prayer Textarea */}
            <div className="group">
              <label className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                <Send className="w-4 h-4 mr-2 text-orange-600" />
                Prayer & Requests
              </label>
              <textarea
                name="prayer"
                value={formData.prayer}
                onChange={handleInputChange}
                placeholder="Pour out your heart in prayer. Share your gratitude, concerns, and requests..."
                className="w-full p-4 bg-white/80 border border-orange-100 rounded-2xl focus:ring-2 focus:ring-orange-300 focus:border-orange-300 transition-all duration-300 text-gray-700 placeholder-gray-400 shadow-sm group-hover:shadow-md resize-none"
                rows="4"
                disabled={isLoading}
                required
              />
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button 
                type="submit"
                disabled={isLoading}
                className="group relative w-full overflow-hidden bg-gradient-to-r from-amber-500 to-orange-500 text-white py-4 px-8 rounded-2xl font-medium text-lg shadow-xl hover:shadow-amber-200/50 transition-all duration-500 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-rose-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <span className="relative flex items-center justify-center">
                  {isLoading ? 'Saving Sacred Entry...' : 'Save Sacred Entry'}
                  <BookOpen className={`ml-3 w-5 h-5 transition-transform duration-300 ${isLoading ? 'animate-spin' : 'group-hover:rotate-12'}`} />
                </span>
              </button>
            </div>
          </div>

          {/* Inspirational Quote */}
          <div className="mt-8 text-center">
            <p className="text-gray-500/80 italic text-sm font-light">
              "Write it on the tablet of your heart." — Proverbs 7:3
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}

export default NewEntry;