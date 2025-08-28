import { BookOpen, Heart, Send, Calendar, ArrowLeft, Filter, Search, ChevronDown, Edit3, Trash2, Save, X, AlertTriangle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ViewEntries() {
  const navigate = useNavigate();
  const [entries, setEntries] = useState([]);
  const [filteredEntries, setFilteredEntries] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState('desc'); // 'desc' for newest first, 'asc' for oldest first
  const [expandedEntry, setExpandedEntry] = useState(null);
  const [editingEntry, setEditingEntry] = useState(null);
  const [editForm, setEditForm] = useState({
    scripture: '',
    reflection: '',
    prayer: ''
  });
  const [deleteConfirmation, setDeleteConfirmation] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetchAllEntries();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    filterAndSortEntries();
  }, [entries, selectedDate, searchTerm, sortOrder]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchAllEntries = async () => {
    try {
      console.log('Fetching all entries from API...');
      
      // First try to load from localStorage immediately for better UX
      const hasLocalData = tryLoadFromLocalStorage();
      
      // Get token and determine endpoint
      const token = localStorage.getItem('authToken');
      const isValidToken = token && token !== 'demo-token' && !token.startsWith('demo-token');
      
      if (!isValidToken) {
        console.log('No valid token, using localStorage data only');
        setIsLoading(false);
        return;
      }

      const endpoint = 'http://127.0.0.1:8000/devotionals/';
      const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      };

      const response = await fetch(endpoint, { 
        method: 'GET',
        headers 
      });

      console.log('API Response status:', response.status);
      
      if (response.ok) {
        const fetchedEntries = await response.json();
        console.log('Fetched entries:', fetchedEntries);
        
        if (fetchedEntries && Array.isArray(fetchedEntries) && fetchedEntries.length > 0) {
          const formattedEntries = fetchedEntries.map(entry => ({
            id: entry.id,
            scripture: entry.scripture_verse || entry.scripture || 'No scripture provided',
            reflection: entry.reflection || 'No reflection provided',
            prayer: entry.prayer || 'No prayer provided',
            date: new Date(entry.created_at).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            }),
            rawDate: new Date(entry.created_at),
            created_at: entry.created_at
          }));
          
          setEntries(formattedEntries);
          
          // Update localStorage with fresh data
          localStorage.setItem('devotionalEntries', JSON.stringify(fetchedEntries));
        } else {
          console.log('No entries found in API response');
          if (!hasLocalData) {
            setEntries([]);
          }
        }
      } else {
        console.error('API response not ok:', response.status, response.statusText);
        
        if (response.status === 401) {
          console.log('Authentication failed, clearing token');
          localStorage.removeItem('authToken');
        }
        
        if (!hasLocalData) {
          setEntries([]);
        }
      }
    } catch (error) {
      console.error('Error fetching entries:', error);
      
      // If we don't have local data loaded yet, try to load it
      const hasLocalData = tryLoadFromLocalStorage();
      if (!hasLocalData) {
        setEntries([]);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const tryLoadFromLocalStorage = () => {
    try {
      const savedEntries = localStorage.getItem('devotionalEntries');
      if (savedEntries) {
        const parsedEntries = JSON.parse(savedEntries);
        if (Array.isArray(parsedEntries) && parsedEntries.length > 0) {
          const formattedEntries = parsedEntries.map(entry => ({
            id: entry.id || Date.now() + Math.random(),
            scripture: entry.scripture_verse || entry.scripture || 'No scripture provided',
            reflection: entry.reflection || 'No reflection provided',
            prayer: entry.prayer || 'No prayer provided',
            date: entry.created_at 
              ? new Date(entry.created_at).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })
              : new Date().toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                }),
            rawDate: entry.created_at ? new Date(entry.created_at) : new Date(),
            created_at: entry.created_at || new Date().toISOString()
          }));
          
          setEntries(formattedEntries);
          return true; // Successfully loaded data
        }
      }
      return false; // No data found
    } catch (error) {
      console.error('Error loading from localStorage:', error);
      return false;
    }
  };

  const filterAndSortEntries = () => {
    let filtered = [...entries];

    // Filter by date
    if (selectedDate) {
      filtered = filtered.filter(entry => {
        const entryDate = new Date(entry.created_at).toDateString();
        const filterDate = new Date(selectedDate).toDateString();
        return entryDate === filterDate;
      });
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(entry =>
        entry.scripture.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.reflection.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.prayer.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Sort by date
    filtered.sort((a, b) => {
      const dateA = new Date(a.created_at);
      const dateB = new Date(b.created_at);
      return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
    });

    setFilteredEntries(filtered);
  };

  const handleBack = () => {
    localStorage.removeItem('currentEntry');
    navigate('/dashboard');
  };

  const handleRefresh = () => {
    setIsLoading(true);
    setSearchTerm('');
    setSelectedDate('');
    setEditingEntry(null);
    setDeleteConfirmation(null);
    setExpandedEntry(null);
    localStorage.removeItem('currentEntry');
    fetchAllEntries();
  };

  const toggleEntry = (entryId) => {
    setExpandedEntry(expandedEntry === entryId ? null : entryId);
  };

  const getUniqueMonths = () => {
    const months = entries.map(entry => {
      const date = new Date(entry.created_at);
      return {
        value: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`,
        label: date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' })
      };
    });
    
    // Remove duplicates
    const uniqueMonths = months.filter((month, index, self) => 
      index === self.findIndex(m => m.value === month.value)
    );
    
    return uniqueMonths.sort((a, b) => b.value.localeCompare(a.value));
  };

  const handleEditEntry = (entry) => {
    setEditingEntry(entry.id);
    setEditForm({
      scripture: entry.scripture,
      reflection: entry.reflection,
      prayer: entry.prayer
    });
    setExpandedEntry(entry.id);
  };

  const handleCancelEdit = () => {
    setEditingEntry(null);
    setEditForm({
      scripture: '',
      reflection: '',
      prayer: ''
    });
  };

  const handleSaveEdit = async (entryId) => {
    if (!editForm.scripture.trim() || !editForm.reflection.trim() || !editForm.prayer.trim()) {
      alert('All fields are required');
      return;
    }

    setIsUpdating(true);
    
    try {
      const token = localStorage.getItem('authToken');
      const isValidToken = token && token !== 'demo-token' && !token.startsWith('demo-token');
      
      let apiSuccess = false;
      
      if (isValidToken) {
        try {
          // Update via API
          const response = await fetch(`http://127.0.0.1:8000/devotionals/${entryId}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
              scripture_verse: editForm.scripture,
              reflection: editForm.reflection,
              prayer: editForm.prayer
            })
          });

          if (response.ok) {
            console.log('Entry updated successfully via API');
            apiSuccess = true;
          } else {
            console.error('API update failed:', response.status, response.statusText);
            if (response.status === 401 || response.status === 500) {
              console.log('Authentication or server error, removing token');
              localStorage.removeItem('authToken');
            }
          }
        } catch (apiError) {
          console.error('API update error:', apiError);
        }
      }

      // Update in localStorage regardless of API success
      try {
        const savedEntries = localStorage.getItem('devotionalEntries');
        if (savedEntries) {
          const parsedEntries = JSON.parse(savedEntries);
          const updatedEntries = parsedEntries.map(entry => 
            entry.id == entryId // Use loose equality to handle string/number ID mismatches
              ? { 
                  ...entry, 
                  scripture_verse: editForm.scripture,
                  scripture: editForm.scripture,
                  reflection: editForm.reflection,
                  prayer: editForm.prayer,
                  updated_at: new Date().toISOString()
                }
              : entry
          );
          localStorage.setItem('devotionalEntries', JSON.stringify(updatedEntries));
          console.log('Entry updated in localStorage');
        }
      } catch (localError) {
        console.error('localStorage update error:', localError);
      }

      // Update component state
      setEntries(prevEntries => 
        prevEntries.map(entry => 
          entry.id == entryId // Use loose equality
            ? { 
                ...entry, 
                scripture: editForm.scripture,
                reflection: editForm.reflection,
                prayer: editForm.prayer
              }
            : entry
        )
      );

      setEditingEntry(null);
      setEditForm({ scripture: '', reflection: '', prayer: '' });
      
      if (apiSuccess) {
        console.log('Entry updated successfully');
      } else if (isValidToken) {
        alert('Entry updated locally. Server connection issue - changes saved locally only.');
      }
      
    } catch (error) {
      console.error('Error updating entry:', error);
      alert('Failed to update entry. Please try again.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteEntry = async (entryId) => {
    setIsDeleting(true);
    
    try {
      const token = localStorage.getItem('authToken');
      const isValidToken = token && token !== 'demo-token' && !token.startsWith('demo-token');
      
      let apiSuccess = false;
      
      if (isValidToken) {
        try {
          // Delete via API
          const response = await fetch(`http://127.0.0.1:8000/devotionals/${entryId}`, {
            method: 'DELETE',
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });

          if (response.ok) {
            console.log('Entry deleted successfully via API');
            apiSuccess = true;
          } else {
            console.error('API delete failed:', response.status, response.statusText);
            if (response.status === 401) {
              localStorage.removeItem('authToken');
            }
          }
        } catch (apiError) {
          console.error('API delete error:', apiError);
        }
      }

      // Remove from localStorage regardless of API success
      try {
        const savedEntries = localStorage.getItem('devotionalEntries');
        if (savedEntries) {
          const parsedEntries = JSON.parse(savedEntries);
          const filteredEntries = parsedEntries.filter(entry => entry.id != entryId); // Use loose equality
          localStorage.setItem('devotionalEntries', JSON.stringify(filteredEntries));
          console.log('Entry removed from localStorage');
        }
      } catch (localError) {
        console.error('localStorage delete error:', localError);
      }

      // Update component state
      setEntries(prevEntries => prevEntries.filter(entry => entry.id != entryId)); // Use loose equality
      setDeleteConfirmation(null);
      setExpandedEntry(null);
      
      if (!apiSuccess && isValidToken) {
        alert('Entry deleted locally, but failed to sync with server. The entry has been removed from your view.');
      }
      
    } catch (error) {
      console.error('Error deleting entry:', error);
      alert('Failed to delete entry. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  const confirmDelete = (entry) => {
    setDeleteConfirmation(entry);
  };

  const cancelDelete = () => {
    setDeleteConfirmation(null);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 flex items-center justify-center">
        <div className="text-center">
          <BookOpen className="w-12 h-12 text-amber-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600 font-light">Loading your sacred entries...</p>
        </div>
      </div>
    );
  }

  if (!entries || entries.length === 0) {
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

      <div className="relative max-w-4xl mx-auto">
        {/* Back Button */}
        <button onClick={handleBack} className="group mb-6 flex items-center text-gray-600 hover:text-amber-700 transition-colors duration-300">
          <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform duration-300" />
          <span className="font-medium">Back to Dashboard</span>
        </button>

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-white to-amber-50 rounded-full shadow-xl border border-amber-100 mb-4">
            <BookOpen className="w-8 h-8 text-amber-600" />
          </div>
          <h1 className="text-4xl font-light text-gray-800 mb-2">
            Sacred <span className="font-medium text-amber-700">Entries</span>
          </h1>
          <p className="text-gray-600/80 font-light">
            {filteredEntries.length} of {entries.length} entries
          </p>
        </div>

        {/* Filters and Search */}
        <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 shadow-xl border border-white/50 mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search in scripture, reflection, or prayer..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white/80 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
              />
            </div>

            {/* Date Filter */}
            <div className="relative">
              <Calendar className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="pl-12 pr-4 py-3 bg-white/80 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
              />
            </div>

            {/* Sort Order */}
            <button
              onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
              className="flex items-center px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-2xl font-medium hover:shadow-lg transition-all duration-300"
            >
              <Filter className="w-5 h-5 mr-2" />
              {sortOrder === 'desc' ? 'Newest First' : 'Oldest First'}
            </button>

            {/* Refresh Button */}
            <button 
              onClick={handleRefresh}
              className="px-6 py-3 bg-white/80 text-gray-700 rounded-2xl font-medium border border-gray-200 hover:bg-gray-50 transition-all duration-300"
            >
              Refresh
            </button>
          </div>

          {/* Clear Filters */}
          {(selectedDate || searchTerm) && (
            <div className="mt-4 flex items-center justify-between">
              <div className="flex gap-2">
                {selectedDate && (
                  <span className="inline-flex items-center px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-sm">
                    Date: {new Date(selectedDate).toLocaleDateString()}
                    <button onClick={() => setSelectedDate('')} className="ml-2 text-amber-600 hover:text-amber-800">×</button>
                  </span>
                )}
                {searchTerm && (
                  <span className="inline-flex items-center px-3 py-1 bg-rose-100 text-rose-800 rounded-full text-sm">
                    Search: "{searchTerm}"
                    <button onClick={() => setSearchTerm('')} className="ml-2 text-rose-600 hover:text-rose-800">×</button>
                  </span>
                )}
              </div>
              <button 
                onClick={() => {
                  setSelectedDate('');
                  setSearchTerm('');
                }}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Clear all
              </button>
            </div>
          )}
        </div>

        {/* Entries List */}
        <div className="space-y-6">
          {filteredEntries.map((entry) => (
            <div key={entry.id} className="bg-white/70 backdrop-blur-sm rounded-3xl shadow-xl border border-white/50 overflow-hidden">
              {/* Entry Header */}
              <div 
                className="p-6 cursor-pointer hover:bg-white/50 transition-all duration-300"
                onClick={() => editingEntry !== entry.id && toggleEntry(entry.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center flex-1">
                    <div className="w-12 h-12 bg-gradient-to-br from-amber-100 to-amber-200 rounded-full flex items-center justify-center mr-4">
                      <BookOpen className="w-6 h-6 text-amber-700" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-gray-800">{entry.date}</h3>
                      <p className="text-gray-600 text-sm truncate max-w-md">
                        {entry.scripture.substring(0, 60)}...
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {/* Edit Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditEntry(entry);
                      }}
                      className="p-2 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all duration-300"
                      title="Edit entry"
                    >
                      <Edit3 className="w-5 h-5" />
                    </button>
                    
                    {/* Delete Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        confirmDelete(entry);
                      }}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-300"
                      title="Delete entry"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                    
                    <ChevronDown 
                      className={`w-6 h-6 text-gray-400 transition-transform duration-300 ${
                        expandedEntry === entry.id ? 'rotate-180' : ''
                      }`} 
                    />
                  </div>
                </div>
              </div>

              {/* Expanded Entry Content */}
              {expandedEntry === entry.id && (
                <div className="px-6 pb-6 space-y-6">
                  {editingEntry === entry.id ? (
                    /* Edit Form */
                    <div className="space-y-6">
                      {/* Edit Header */}
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-lg font-semibold text-gray-800 flex items-center">
                          <Edit3 className="w-5 h-5 mr-2 text-amber-600" />
                          Editing Entry
                        </h4>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleSaveEdit(entry.id)}
                            disabled={isUpdating}
                            className="flex items-center px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg font-medium hover:shadow-lg transition-all duration-300 disabled:opacity-50"
                          >
                            {isUpdating ? (
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                            ) : (
                              <Save className="w-4 h-4 mr-2" />
                            )}
                            {isUpdating ? 'Saving...' : 'Save'}
                          </button>
                          <button
                            onClick={handleCancelEdit}
                            disabled={isUpdating}
                            className="flex items-center px-4 py-2 bg-gray-500 text-white rounded-lg font-medium hover:bg-gray-600 transition-all duration-300 disabled:opacity-50"
                          >
                            <X className="w-4 h-4 mr-2" />
                            Cancel
                          </button>
                        </div>
                      </div>

                      {/* Scripture Edit */}
                      <div>
                        <label className="flex items-center mb-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-amber-100 to-amber-200 rounded-full flex items-center justify-center mr-3">
                            <BookOpen className="w-4 h-4 text-amber-700" />
                          </div>
                          <span className="text-lg font-semibold text-gray-800">Scripture</span>
                        </label>
                        <textarea
                          value={editForm.scripture}
                          onChange={(e) => setEditForm(prev => ({ ...prev, scripture: e.target.value }))}
                          className="w-full p-4 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
                          rows="3"
                          placeholder="Enter scripture verse..."
                        />
                      </div>

                      {/* Reflection Edit */}
                      <div>
                        <label className="flex items-center mb-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-rose-100 to-rose-200 rounded-full flex items-center justify-center mr-3">
                            <Heart className="w-4 h-4 text-rose-700" />
                          </div>
                          <span className="text-lg font-semibold text-gray-800">Reflection</span>
                        </label>
                        <textarea
                          value={editForm.reflection}
                          onChange={(e) => setEditForm(prev => ({ ...prev, reflection: e.target.value }))}
                          className="w-full p-4 bg-gradient-to-r from-rose-50 to-pink-50 border border-rose-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 resize-none"
                          rows="5"
                          placeholder="Enter your reflection..."
                        />
                      </div>

                      {/* Prayer Edit */}
                      <div>
                        <label className="flex items-center mb-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-orange-100 to-orange-200 rounded-full flex items-center justify-center mr-3">
                            <Send className="w-4 h-4 text-orange-700" />
                          </div>
                          <span className="text-lg font-semibold text-gray-800">Prayer</span>
                        </label>
                        <textarea
                          value={editForm.prayer}
                          onChange={(e) => setEditForm(prev => ({ ...prev, prayer: e.target.value }))}
                          className="w-full p-4 bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
                          rows="4"
                          placeholder="Enter your prayer..."
                        />
                      </div>
                    </div>
                  ) : (
                    /* View Mode */
                    <>
                      {/* Scripture Section */}
                      <div className="group">
                        <div className="flex items-center mb-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-amber-100 to-amber-200 rounded-full flex items-center justify-center mr-3">
                            <BookOpen className="w-4 h-4 text-amber-700" />
                          </div>
                          <h4 className="text-lg font-semibold text-gray-800">Scripture</h4>
                        </div>
                        <div className="bg-gradient-to-r from-amber-50 to-orange-50 p-4 rounded-xl border border-amber-100">
                          <p className="text-amber-800 font-medium italic">
                            "{entry.scripture}"
                          </p>
                        </div>
                      </div>

                      {/* Reflection Section */}
                      <div className="group">
                        <div className="flex items-center mb-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-rose-100 to-rose-200 rounded-full flex items-center justify-center mr-3">
                            <Heart className="w-4 h-4 text-rose-700" />
                          </div>
                          <h4 className="text-lg font-semibold text-gray-800">Reflection</h4>
                        </div>
                        <div className="bg-gradient-to-r from-rose-50 to-pink-50 p-4 rounded-xl border border-rose-100">
                          <p className="text-gray-700 leading-relaxed">
                            {entry.reflection}
                          </p>
                        </div>
                      </div>

                      {/* Prayer Section */}
                      <div className="group">
                        <div className="flex items-center mb-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-orange-100 to-orange-200 rounded-full flex items-center justify-center mr-3">
                            <Send className="w-4 h-4 text-orange-700" />
                          </div>
                          <h4 className="text-lg font-semibold text-gray-800">Prayer</h4>
                        </div>
                        <div className="bg-gradient-to-r from-orange-50 to-amber-50 p-4 rounded-xl border border-orange-100">
                          <p className="text-gray-700 leading-relaxed">
                            {entry.prayer}
                          </p>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* No Results Message */}
        {filteredEntries.length === 0 && entries.length > 0 && (
          <div className="text-center py-12">
            <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-light text-gray-700 mb-2">No entries found</h3>
            <p className="text-gray-600 mb-6">Try adjusting your search or date filter.</p>
            <button 
              onClick={() => {
                setSelectedDate('');
                setSearchTerm('');
              }}
              className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-6 py-3 rounded-2xl font-medium hover:shadow-lg transition-all duration-300"
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* Inspirational Quote */}
        <div className="mt-12 text-center">
          <p className="text-gray-500/80 italic text-sm font-light">
            "Your word is a lamp for my feet, a light on my path." — Psalm 119:105
          </p>
        </div>

        {/* Delete Confirmation Modal */}
        {deleteConfirmation && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertTriangle className="w-8 h-8 text-red-600" />
                </div>
                <h3 className="text-2xl font-semibold text-gray-900 mb-2">Delete Entry</h3>
                <p className="text-gray-600 mb-2">
                  Are you sure you want to delete this entry from <strong>{deleteConfirmation.date}</strong>?
                </p>
                <p className="text-sm text-gray-500 mb-6">
                  This action cannot be undone.
                </p>
                
                <div className="flex space-x-4">
                  <button
                    onClick={cancelDelete}
                    disabled={isDeleting}
                    className="flex-1 px-6 py-3 bg-gray-200 text-gray-800 rounded-2xl font-medium hover:bg-gray-300 transition-all duration-300 disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleDeleteEntry(deleteConfirmation.id)}
                    disabled={isDeleting}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-2xl font-medium hover:shadow-lg transition-all duration-300 disabled:opacity-50 flex items-center justify-center"
                  >
                    {isDeleting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                        Deleting...
                      </>
                    ) : (
                      <>
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}