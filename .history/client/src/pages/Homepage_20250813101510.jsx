import React, { useState, useEffect } from 'react';
import { Calendar, Book, Heart, Search, Download, Plus, Menu, X, BookOpen, PenTool } from 'lucide-react';

function Home() {
  const [entries, setEntries] = useState([]);
  const [currentEntry, setCurrentEntry] = useState({
    id: null,
    date: new Date().toISOString().split('T')[0],
    verse: '',
    verseReference: '',
    reflection: '',
    prayer: '',
    mood: '3',
    tags: []
  });
  const [viewMode, setViewMode] = useState('home'); // 'home', 'new', 'history', 'search'
  const [searchTerm, setSearchTerm] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [streakCount, setStreakCount] = useState(0);
  const [filteredEntries, setFilteredEntries] = useState([]);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  // Load entries from memory on component mount
  useEffect(() => {
    calculateStreak(entries);
    setFilteredEntries(entries);
  }, [entries]);

  // Search functionality
  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredEntries(entries);
    } else {
      const filtered = entries.filter(entry =>
        entry.verse.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.verseReference.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.reflection.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.prayer.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredEntries(filtered);
    }
  }, [searchTerm, entries]);

  const calculateStreak = (entriesArray) => {
    if (entriesArray.length === 0) {
      setStreakCount(0);
      return;
    }

    const sortedEntries = [...entriesArray].sort((a, b) => new Date(b.date) - new Date(a.date));
    const today = new Date().toISOString().split('T')[0];
    
    let streak = 0;
    let checkDate = new Date(today);

    for (let entry of sortedEntries) {
      const entryDate = checkDate.toISOString().split('T')[0];
      if (entry.date === entryDate) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }

    setStreakCount(streak);
  };

  const handleInputChange = (field, value) => {
    setCurrentEntry(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Validate required fields
      if (!currentEntry.verse.trim() || !currentEntry.reflection.trim()) {
        alert('Please fill in both verse and reflection fields.');
        return;
      }

      const entryToSave = {
        ...currentEntry,
        id: currentEntry.id || Date.now(),
        createdAt: currentEntry.id ? currentEntry.createdAt : new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      if (currentEntry.id) {
        // Update existing entry
        setEntries(prev => prev.map(entry => 
          entry.id === currentEntry.id ? entryToSave : entry
        ));
      } else {
        // Add new entry
        setEntries(prev => [...prev, entryToSave]);
      }

      // Reset form
      setCurrentEntry({
        id: null,
        date: new Date().toISOString().split('T')[0],
        verse: '',
        verseReference: '',
        reflection: '',
        prayer: '',
        mood: '3',
        tags: []
      });

      setViewMode('history');
      
    } finally {
      setIsSubmitting(false);
    }
  };

  const editEntry = (entry) => {
    setCurrentEntry(entry);
    setViewMode('new');
  };

  const deleteEntry = (id) => {
    if (window.confirm('Are you sure you want to delete this entry?')) {
      setEntries(prev => prev.filter(entry => entry.id !== id));
    }
  };

  const exportEntries = () => {
    const dataStr = JSON.stringify(entries, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `devotional-entries-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const moodLabels = {
    '1': 'Struggling',
    '2': 'Low',
    '3': 'Neutral',
    '4': 'Good',
    '5': 'Excellent'
  };

  const Navigation = () => (
    <nav className="bg-blue-800 text-white p-4">
      <div className="max-w-6xl mx-auto flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <BookOpen className="w-8 h-8" />
          <h1 className="text-xl font-bold">Devotional Journal</h1>
        </div>
        
        {/* Desktop Navigation */}
        <div className="hidden md:flex space-x-6">
          <button
            onClick={() => setViewMode('home')}
            className={`px-4 py-2 rounded ${viewMode === 'home' ? 'bg-blue-600' : 'hover:bg-blue-700'}`}
          >
            Home
          </button>
          <button
            onClick={() => setViewMode('new')}
            className={`px-4 py-2 rounded ${viewMode === 'new' ? 'bg-blue-600' : 'hover:bg-blue-700'}`}
          >
            New Entry
          </button>
          <button
            onClick={() => setViewMode('history')}
            className={`px-4 py-2 rounded ${viewMode === 'history' ? 'bg-blue-600' : 'hover:bg-blue-700'}`}
          >
            History
          </button>
          <button
            onClick={() => setViewMode('search')}
            className={`px-4 py-2 rounded ${viewMode === 'search' ? 'bg-blue-600' : 'hover:bg-blue-700'}`}
          >
            Search
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden"
          onClick={() => setShowMobileMenu(!showMobileMenu)}
        >
          {showMobileMenu ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {showMobileMenu && (
        <div className="md:hidden mt-4 space-y-2">
          {['home', 'new', 'history', 'search'].map(mode => (
            <button
              key={mode}
              onClick={() => {
                setViewMode(mode);
                setShowMobileMenu(false);
              }}
              className={`block w-full text-left px-4 py-2 rounded ${viewMode === mode ? 'bg-blue-600' : 'hover:bg-blue-700'}`}
            >
              {mode.charAt(0).toUpperCase() + mode.slice(1)}
            </button>
          ))}
        </div>
      )}
    </nav>
  );

  const HomeView = () => (
    <div className="flex flex-col items-center justify-center text-center mt-20 p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-blue-700 mb-4">Welcome to Your Devotional Journal</h1>
        <p className="max-w-xl mx-auto text-gray-600 mb-8 text-lg">
          Keep track of your daily Bible readings, reflections, and prayers in one place.
          Build a personal spiritual record that you can revisit anytime.
        </p>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="text-3xl font-bold text-blue-600 mb-2">{entries.length}</div>
            <div className="text-gray-600">Total Entries</div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="text-3xl font-bold text-green-600 mb-2">{streakCount}</div>
            <div className="text-gray-600">Day Streak</div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="text-3xl font-bold text-purple-600 mb-2">
              {entries.length > 0 ? Math.round(entries.length / ((Date.now() - new Date(entries[0]?.date).getTime()) / (1000 * 60 * 60 * 24))) || 1 : 0}
            </div>
            <div className="text-gray-600">Entries/Week</div>
          </div>
        </div>

        <div className="space-y-4">
          <button
            onClick={() => setViewMode('new')}
            className="bg-blue-600 text-white px-8 py-3 rounded-lg shadow hover:bg-blue-700 transition-colors text-lg"
          >
            Start Today's Entry
          </button>
          
          {entries.length > 0 && (
            <div>
              <p className="text-gray-600 mb-2">or</p>
              <button
                onClick={() => setViewMode('history')}
                className="bg-gray-600 text-white px-6 py-2 rounded-lg shadow hover:bg-gray-700 transition-colors"
              >
                View Your Journey
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const NewEntryView = () => (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg p-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">
          {currentEntry.id ? 'Edit Entry' : 'New Devotional Entry'}
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date
            </label>
            <input
              type="date"
              value={currentEntry.date}
              onChange={(e) => handleInputChange('date', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Scripture Reference
              </label>
              <input
                type="text"
                placeholder="e.g., John 3:16"
                value={currentEntry.verseReference}
                onChange={(e) => handleInputChange('verseReference', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Spiritual Mood
              </label>
              <select
                value={currentEntry.mood}
                onChange={(e) => handleInputChange('mood', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {Object.entries(moodLabels).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Scripture Verse <span className="text-red-500">*</span>
            </label>
            <textarea
              rows="3"
              placeholder="Enter the verse you read today..."
              value={currentEntry.verse}
              onChange={(e) => handleInputChange('verse', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Reflection <span className="text-red-500">*</span>
            </label>
            <textarea
              rows="6"
              placeholder="What did this verse mean to you? How does it apply to your life?"
              value={currentEntry.reflection}
              onChange={(e) => handleInputChange('reflection', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Prayer
            </label>
            <textarea
              rows="4"
              placeholder="Your prayers, thanksgiving, or requests..."
              value={currentEntry.prayer}
              onChange={(e) => handleInputChange('prayer', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="flex justify-between items-center pt-4">
            <button
              type="button"
              onClick={() => setViewMode('history')}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Saving...' : currentEntry.id ? 'Update Entry' : 'Save Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  const HistoryView = () => (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Your Devotional Journey</h2>
        <div className="flex space-x-2">
          <button
            onClick={exportEntries}
            className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
          <button
            onClick={() => setViewMode('new')}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>New Entry</span>
          </button>
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="text-center py-12">
          <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-gray-600 mb-2">No entries yet</h3>
          <p className="text-gray-500 mb-4">Start your devotional journey today!</p>
          <button
            onClick={() => setViewMode('new')}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Create First Entry
          </button>
        </div>
      ) : (
        <div className="grid gap-6">
          {filteredEntries.sort((a, b) => new Date(b.date) - new Date(a.date)).map((entry) => (
            <div key={entry.id} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">
                    {formatDate(entry.date)}
                  </h3>
                  {entry.verseReference && (
                    <p className="text-blue-600 font-medium">{entry.verseReference}</p>
                  )}
                  <p className="text-sm text-gray-500">
                    Mood: {moodLabels[entry.mood]}
                  </p>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => editEntry(entry)}
                    className="text-blue-600 hover:text-blue-800 p-1"
                  >
                    <PenTool className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="text-red-600 hover:text-red-800 p-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {entry.verse && (
                <div className="mb-4">
                  <h4 className="font-medium text-gray-700 mb-2">Scripture:</h4>
                  <p className="text-gray-600 italic bg-gray-50 p-3 rounded border-l-4 border-blue-200">
                    "{entry.verse}"
                  </p>
                </div>
              )}

              {entry.reflection && (
                <div className="mb-4">
                  <h4 className="font-medium text-gray-700 mb-2">Reflection:</h4>
                  <p className="text-gray-600 whitespace-pre-wrap">{entry.reflection}</p>
                </div>
              )}

              {entry.prayer && (
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">Prayer:</h4>
                  <p className="text-gray-600 whitespace-pre-wrap">{entry.prayer}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const SearchView = () => (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg p-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Search Your Entries</h2>
        
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search verses, reflections, or prayers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="text-sm text-gray-600 mb-4">
          {searchTerm ? `Found ${filteredEntries.length} entries` : `Total ${entries.length} entries`}
        </div>

        <div className="space-y-4 max-h-96 overflow-y-auto">
          {filteredEntries.length === 0 && searchTerm ? (
            <p className="text-center text-gray-500 py-8">No entries found matching your search.</p>
          ) : (
            filteredEntries.sort((a, b) => new Date(b.date) - new Date(a.date)).map((entry) => (
              <div
                key={entry.id}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => editEntry(entry)}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-medium text-gray-800">{formatDate(entry.date)}</h3>
                  {entry.verseReference && (
                    <span className="text-sm text-blue-600">{entry.verseReference}</span>
                  )}
                </div>
                <p className="text-sm text-gray-600 line-clamp-2">
                  {entry.reflection.substring(0, 150)}...
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <main className="pb-8">
        {viewMode === 'home' && <HomeView />}
        {viewMode === 'new' && <NewEntryView />}
        {viewMode === 'history' && <HistoryView />}
        {viewMode === 'search' && <SearchView />}
      </main>
    </div>
  );
}

export default Home;