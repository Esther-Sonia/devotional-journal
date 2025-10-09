import React, { useState, useEffect } from 'react';
import { BookOpen, Heart, Send, Flame, Award, Trophy, Star } from 'lucide-react';
import { supabase } from  '../supabaseClient';
// Utility functions for streak calculations
const getDateString = (date) => {
  return new Date(date).toLocaleDateString('en-CA'); 
};

const getDaysBetween = (date1, date2) => {
  const diffTime = Math.abs(new Date(date2) - new Date(date1));
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

const calculateStreak = (entries) => {
  if (!entries || entries.length === 0) return { currentStreak: 0, longestStreak: 0, streakHistory: [] };

  const sortedEntries = [...entries].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  
  const uniqueDates = [...new Set(sortedEntries.map(entry => getDateString(entry.created_at)))];
  uniqueDates.sort((a, b) => new Date(b) - new Date(a)); 

  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;
  const today = getDateString(new Date());
  const yesterday = getDateString(new Date(Date.now() - 24 * 60 * 60 * 1000));

  // Calculate current streak
  for (let i = 0; i < uniqueDates.length; i++) {
    const currentDate = uniqueDates[i];
    
    if (i === 0) {
      // First entry (most recent)
      if (currentDate === today || currentDate === yesterday) {
        currentStreak = 1;
        tempStreak = 1;
      } else {
        currentStreak = 0;
        break;
      }
    } else {
      const prevDate = uniqueDates[i - 1];
      const daysBetween = getDaysBetween(currentDate, prevDate);
      
      if (daysBetween === 1) {
        currentStreak++;
        tempStreak++;
      } else {
        break;
      }
    }
  }

  // Calculate longest streak
  tempStreak = 0;
  for (let i = 0; i < uniqueDates.length; i++) {
    if (i === 0) {
      tempStreak = 1;
    } else {
      const currentDate = uniqueDates[i];
      const prevDate = uniqueDates[i - 1];
      const daysBetween = getDaysBetween(currentDate, prevDate);
      
      if (daysBetween === 1) {
        tempStreak++;
      } else {
        longestStreak = Math.max(longestStreak, tempStreak);
        tempStreak = 1;
      }
    }
  }
  longestStreak = Math.max(longestStreak, tempStreak);

  return {
    currentStreak,
    longestStreak,
    streakHistory: uniqueDates
  };
};

const getStreakMilestones = (streak) => {
  const milestones = [
    { days: 10, name: "Faithful Ten", icon: "🙏", color: "from-blue-400 to-blue-600" },
    { days: 21, name: "Sacred Habit", icon: "✨", color: "from-purple-400 to-purple-600" },
    { days: 30, name: "Monthly Devotion", icon: "🌟", color: "from-amber-400 to-orange-600" },
    { days: 100, name: "Centurion of Faith", icon: "👑", color: "from-rose-400 to-pink-600" }
  ];

  return milestones.map(milestone => ({
    ...milestone,
    achieved: streak >= milestone.days,
    progress: Math.min((streak / milestone.days) * 100, 100)
  }));
};

// Streak Dashboard Component
function StreakDashboard({ entries }) {
  const [streakData, setStreakData] = useState({ currentStreak: 0, longestStreak: 0, streakHistory: [] });
  const [milestones, setMilestones] = useState([]);
  const [showAchievements, setShowAchievements] = useState(false);

  useEffect(() => {
    const calculated = calculateStreak(entries);
    setStreakData(calculated);
    setMilestones(getStreakMilestones(calculated.currentStreak));
  }, [entries]);

  const nextMilestone = milestones.find(m => !m.achieved);
  const achievedMilestones = milestones.filter(m => m.achieved);

  return (
    <div className="mb-8">
      {/* Current Streak Display */}
      <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-xl border border-white/50 mb-6">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-orange-400 to-red-500 rounded-full shadow-xl mb-4">
            <Flame className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">
            {streakData.currentStreak} Day Streak
          </h2>
          <p className="text-gray-600">
            Longest streak: {streakData.longestStreak} days
          </p>
        </div>

        {/* Next Milestone Progress */}
        {nextMilestone && (
          <div className="mt-6 p-4 bg-gradient-to-r from-gray-50 to-white rounded-2xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">
                Next: {nextMilestone.name} ({nextMilestone.days} days)
              </span>
              <span className="text-sm text-gray-600">
                {streakData.currentStreak}/{nextMilestone.days}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className={`h-3 rounded-full bg-gradient-to-r ${nextMilestone.color} transition-all duration-500`}
                style={{ width: `${Math.min(nextMilestone.progress, 100)}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Milestones Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {milestones.map((milestone, index) => (
          <div 
            key={milestone.days}
            className={`p-4 rounded-2xl border-2 transition-all duration-300 ${
              milestone.achieved 
                ? 'bg-white shadow-xl border-green-200' 
                : 'bg-gray-50 border-gray-200'
            }`}
          >
            <div className="text-center">
              <div className={`text-2xl mb-2 ${milestone.achieved ? 'filter-none' : 'grayscale'}`}>
                {milestone.icon}
              </div>
              <div className={`text-sm font-medium ${milestone.achieved ? 'text-gray-800' : 'text-gray-500'}`}>
                {milestone.name}
              </div>
              <div className={`text-xs ${milestone.achieved ? 'text-green-600' : 'text-gray-400'}`}>
                {milestone.days} days
              </div>
              {milestone.achieved && (
                <div className="mt-2">
                  <Award className="w-4 h-4 text-green-500 mx-auto" />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Achievement Button */}
      {achievedMilestones.length > 0 && (
        <div className="text-center">
          <button
            onClick={() => setShowAchievements(!showAchievements)}
            className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-medium shadow-lg hover:shadow-purple-200/50 transition-all duration-300 transform hover:scale-105"
          >
            <Trophy className="w-5 h-5 mr-2" />
            View Achievements ({achievedMilestones.length})
          </button>
        </div>
      )}

      {/* Achievement Modal/Details */}
      {showAchievements && (
        <div className="mt-6 p-6 bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl border border-purple-200">
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
            <Star className="w-6 h-6 text-purple-600 mr-2" />
            Your Achievements
          </h3>
          <div className="grid gap-3">
            {achievedMilestones.map((milestone, index) => (
              <div key={milestone.days} className="flex items-center p-3 bg-white rounded-xl shadow-sm">
                <span className="text-2xl mr-3">{milestone.icon}</span>
                <div className="flex-1">
                  <div className="font-medium text-gray-800">{milestone.name}</div>
                  <div className="text-sm text-gray-600">{milestone.days} consecutive days</div>
                </div>
                <Award className="w-5 h-5 text-green-500" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function NewEntry() {
  const [formData, setFormData] = useState({
    scripture: '',
    reflection: '',
    prayer: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [entries, setEntries] = useState([]);
  const [showStreak, setShowStreak] = useState(false);

  // Load entries on component mount
  // Replace the existing useEffect with this:
useEffect(() => {
  fetchEntriesFromSupabase();
}, []);

const fetchEntriesFromSupabase = async () => {
  try {
    const { data, error } = await supabase
      .from('devotionals')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase fetch error:', error);
      throw error;
    }

    if (data && data.length > 0) {
      console.log('Fetched entries from Supabase:', data);
      setEntries(data);
      // Sync to localStorage as backup
      localStorage.setItem('devotionalEntries', JSON.stringify(data));
    } else {
      console.log('No entries found in Supabase');
      // Try loading from localStorage as fallback
      const localEntries = JSON.parse(localStorage.getItem('devotionalEntries') || '[]');
      setEntries(localEntries);
    }
  } catch (error) {
    console.error('Error fetching from Supabase:', error);
    // Fallback to localStorage
    try {
      const localEntries = JSON.parse(localStorage.getItem('devotionalEntries') || '[]');
      setEntries(localEntries);
    } catch (localError) {
      console.error('Error loading from localStorage:', localError);
      setEntries([]);
    }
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

  const saveToLocalStorage = (entry) => {
    try {
      const existingEntries = JSON.parse(localStorage.getItem('devotionalEntries') || '[]');
      const newEntry = {
        ...entry,
        id: entry.id || Date.now(),
        created_at: entry.created_at || new Date().toISOString()
      };
      const updatedEntries = [...existingEntries, newEntry];
      localStorage.setItem('devotionalEntries', JSON.stringify(updatedEntries));
      localStorage.setItem('currentEntry', JSON.stringify(newEntry));
      setEntries(updatedEntries); // Update local state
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

  // Validation
  if (!formData.scripture.trim() || !formData.reflection.trim() || !formData.prayer.trim()) {
    setError('Please fill in all fields');
    return;
  }

  setIsLoading(true);
  
  try {
    // Save directly to Supabase
    const { data, error: supabaseError } = await supabase
      .from('devotionals')
      .insert([
        {
          scripture_verse: formData.scripture,
          reflection: formData.reflection,
          prayer: formData.prayer,
          created_at: new Date().toISOString()
        }
      ])
      .select();

    if (supabaseError) {
      console.error('Supabase error:', supabaseError);
      throw supabaseError;
    }

    console.log('Entry saved to Supabase:', data);

    // Update local state with new entry
    if (data && data[0]) {
      const newEntry = {
        ...data[0],
        id: data[0].id,
        scripture: data[0].scripture_verse,
        created_at: data[0].created_at
      };
      
      setEntries(prev => [newEntry, ...prev]);
      
      // Also save to localStorage as backup
      const existingEntries = JSON.parse(localStorage.getItem('devotionalEntries') || '[]');
      const updatedEntries = [data[0], ...existingEntries];
      localStorage.setItem('devotionalEntries', JSON.stringify(updatedEntries));
    }

    setSuccess('Sacred entry saved successfully to Supabase!');
    
    // Clear form after 2 seconds
    setTimeout(() => {
      setFormData({
        scripture: '',
        reflection: '',
        prayer: ''
      });
      setSuccess('');
    }, 2000);
    
  } catch (error) {
    console.error('Error saving to Supabase:', error);
    setError(`Failed to save entry: ${error.message || 'Please check your connection'}`);
    
    // Optional: Fallback to localStorage only
    try {
      const localEntry = {
        id: Date.now(),
        scripture_verse: formData.scripture,
        reflection: formData.reflection,
        prayer: formData.prayer,
        created_at: new Date().toISOString(),
        synced: false
      };
      
      const existingEntries = JSON.parse(localStorage.getItem('devotionalEntries') || '[]');
      const updatedEntries = [localEntry, ...existingEntries];
      localStorage.setItem('devotionalEntries', JSON.stringify(updatedEntries));
      setEntries(prev => [localEntry, ...prev]);
      
      setError('Saved locally. Will sync when connection is restored.');
    } catch (localError) {
      setError('Failed to save entry. Please try again.');
    }
  } finally {
    setIsLoading(false);
  }
};

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 py-12 px-6">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-32 left-20 w-20 h-20 bg-gradient-to-br from-amber-200/20 to-orange-200/20 rounded-full blur-xl"></div>
        <div className="absolute bottom-40 right-20 w-16 h-16 bg-gradient-to-br from-rose-200/20 to-pink-200/20 rounded-full blur-xl"></div>
      </div>

      <div className="relative max-w-3xl mx-auto">
        {/* Navigation */}
        <div className="flex justify-center mb-8">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-2 shadow-lg border border-white/50">
            <div className="flex space-x-2">
              <button
                onClick={() => setShowStreak(false)}
                className={`px-6 py-2 rounded-xl font-medium transition-all duration-300 ${
                  !showStreak 
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg' 
                    : 'text-gray-600 hover:bg-white/50'
                }`}
              >
                New Entry
              </button>
              <button
                onClick={() => setShowStreak(true)}
                className={`px-6 py-2 rounded-xl font-medium transition-all duration-300 flex items-center ${
                  showStreak 
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg' 
                    : 'text-gray-600 hover:bg-white/50'
                }`}
              >
                <Flame className="w-4 h-4 mr-2" />
                Streak
              </button>
            </div>
          </div>
        </div>

        {showStreak ? (
          <>
            {/* Header for Streak View */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-white to-purple-50 rounded-full shadow-xl border border-purple-100 mb-4">
                <Flame className="w-8 h-8 text-purple-600" />
              </div>
              <h1 className="text-4xl font-light text-gray-800 mb-2">
                Your <span className="font-medium text-purple-700">Streak Journey</span>
              </h1>
              <p className="text-gray-600/80 font-light">
                Track your daily devotional progress and celebrate milestones
              </p>
            </div>
            <StreakDashboard entries={entries} />
          </>
        ) : (
          <>
            {/* Header for New Entry */}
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
          </>
        )}
      </div>
    </div>
  );
}

export default NewEntry;