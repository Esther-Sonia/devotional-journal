import { BookOpen, Heart, Send } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom'; // Add this import

function NewEntry() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    scripture: '',
    reflection: '',
    prayer: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async () => {
    // Validate form
    if (!formData.scripture.trim() || !formData.reflection.trim() || !formData.prayer.trim()) {
      alert('Please fill in all fields');
      return;
    }

    setIsLoading(true);
    
    try {
      // API call to save the entry
      const response = await fetch('http://127.0.0.1:8000/devotionals/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Add authorization header if needed
          // 'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          scripture_verse: formData.scripture,
          reflection: formData.reflection,
          prayer: formData.prayer
        })
      });

      if (response.ok) {
        const savedEntry = await response.json();
        
        // Save to localStorage for immediate access (optional)
        const existingEntries = JSON.parse(localStorage.getItem('devotionalEntries') || '[]');
        existingEntries.push(savedEntry);
        localStorage.setItem('devotionalEntries', JSON.stringify(existingEntries));
        localStorage.setItem('currentEntry', JSON.stringify(savedEntry));
        
        // Navigate to view entry page
        navigate('/view');
        
        // Reset form
        setFormData({
          scripture: '',
          reflection: '',
          prayer: ''
        });
      } else {
        throw new Error('Failed to save entry');
      }
    } catch (error) {
      console.error('Error saving entry:', error);
      alert('Failed to save entry. Please try again.');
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
        <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-white/50">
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
              />
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button 
                type="button"
                onClick={handleSubmit}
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
        </div>
      </div>
    </div>
  );
}

export default NewEntry;