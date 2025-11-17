import React, { useState, useEffect } from 'react';
import { Trash2, Edit2, Plus, X, Save, Search, Menu, Folder, Star, Clock, Tag, StickyNote, TrendingUp } from 'lucide-react';

// Initial notes data
const initialNotes = [
  {
    id: 1,
    title: "Meeting Notes",
    description: "Discussion about project milestones and upcoming deliverables. Need to follow up with the team on Q1 goals.",
    category: "Work",
    createdAt: "2025-01-12T09:00:00Z",
    color: "blue",
    pinned: false
  },
  {
    id: 2,
    title: "Shopping List",
    description: "Groceries: Milk, Eggs, Bread, Fruits, Vegetables",
    category: "Personal",
    createdAt: "2025-01-13T14:30:00Z",
    color: "green",
    pinned: true
  },
  {
    id: 3,
    title: "App Feature Ideas",
    description: "Consider adding dark mode, voice notes, and collaboration features",
    category: "Ideas",
    createdAt: "2025-01-14T11:15:00Z",
    color: "purple",
    pinned: false
  },
  {
    id: 4,
    title: "Quarterly Review",
    description: "Prepare presentation for Q4 performance review. Include metrics and achievements.",
    category: "Work",
    createdAt: "2025-01-15T08:00:00Z",
    color: "orange",
    pinned: false
  }
];

const categories = ["All Notes", "Work", "Personal", "Ideas"];

const colorOptions = [
  { name: "blue", class: "bg-blue-50 border-blue-200 hover:border-blue-300", accent: "bg-blue-500" },
  { name: "green", class: "bg-green-50 border-green-200 hover:border-green-300", accent: "bg-green-500" },
  { name: "purple", class: "bg-purple-50 border-purple-200 hover:border-purple-300", accent: "bg-purple-500" },
  { name: "orange", class: "bg-orange-50 border-orange-200 hover:border-orange-300", accent: "bg-orange-500" },
  { name: "pink", class: "bg-pink-50 border-pink-200 hover:border-pink-300", accent: "bg-pink-500" },
  { name: "yellow", class: "bg-yellow-50 border-yellow-200 hover:border-yellow-300", accent: "bg-yellow-500" },
];

const NotesApp = () => {
  const [notes, setNotes] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All Notes");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [viewMode, setViewMode] = useState("grid");
  const [sortBy, setSortBy] = useState("newest");
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "Work",
    color: "blue"
  });

  useEffect(() => {
    const stored = localStorage.getItem('notes');
    if (stored) {
      setNotes(JSON.parse(stored));
    } else {
      setNotes(initialNotes);
      localStorage.setItem('notes', JSON.stringify(initialNotes));
    }
  }, []);

  useEffect(() => {
    if (notes.length > 0) {
      localStorage.setItem('notes', JSON.stringify(notes));
    }
  }, [notes]);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    const options = { month: 'short', day: 'numeric', year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined };
    return date.toLocaleDateString('en-US', options);
  };

  const getDuplicateCount = (title, category, currentId) => {
    return notes.filter(n => 
      n.title === title && 
      n.category === category && 
      n.id !== currentId
    ).length;
  };

  const handleSubmit = () => {
    if (!formData.title.trim() || !formData.description.trim()) {
      alert("Please fill in all fields");
      return;
    }

    if (editingNote) {
      setNotes(notes.map(note => 
        note.id === editingNote.id 
          ? { ...note, ...formData }
          : note
      ));
    } else {
      const duplicateCount = getDuplicateCount(formData.title, formData.category, null);
      const newNote = {
        id: Date.now(),
        title: duplicateCount > 0 ? `${formData.title} (${duplicateCount})` : formData.title,
        description: formData.description,
        category: formData.category,
        color: formData.color,
        pinned: false,
        createdAt: new Date().toISOString()
      };
      setNotes([newNote, ...notes]);
    }

    closeModal();
  };

  const openModal = (note = null) => {
    if (note) {
      setEditingNote(note);
      setFormData({
        title: note.title,
        description: note.description,
        category: note.category,
        color: note.color || "blue"
      });
    } else {
      setEditingNote(null);
      setFormData({
        title: "",
        description: "",
        category: "Work",
        color: "blue"
      });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingNote(null);
    setFormData({
      title: "",
      description: "",
      category: "Work",
      color: "blue"
    });
  };

  const handleDelete = (id) => {
    setNotes(notes.filter(note => note.id !== id));
    setDeleteConfirm(null);
  };

  const togglePin = (id) => {
    setNotes(notes.map(note => 
      note.id === id ? { ...note, pinned: !note.pinned } : note
    ));
  };

  const filteredNotes = notes.filter(note => {
    const matchesCategory = selectedCategory === "All Notes" || note.category === selectedCategory;
    const matchesSearch = note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         note.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const sortedNotes = [...filteredNotes].sort((a, b) => {
    if (a.pinned !== b.pinned) return b.pinned ? 1 : -1;
    
    if (sortBy === "newest") {
      return new Date(b.createdAt) - new Date(a.createdAt);
    } else if (sortBy === "oldest") {
      return new Date(a.createdAt) - new Date(b.createdAt);
    } else if (sortBy === "title") {
      return a.title.localeCompare(b.title);
    }
    return 0;
  });

  const getColorClass = (colorName) => {
    return colorOptions.find(c => c.name === colorName)?.class || colorOptions[0].class;
  };

  const getAccentClass = (colorName) => {
    return colorOptions.find(c => c.name === colorName)?.accent || colorOptions[0].accent;
  };

  const categoryIcons = {
    "All Notes": StickyNote,
    "Work": TrendingUp,
    "Personal": Star,
    "Ideas": Tag
  };

  return (
    <div className="flex h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 overflow-hidden">
      {/* Enhanced Sidebar */}
      <aside className={`${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 fixed lg:static inset-y-0 left-0 z-30 w-72 bg-white/80 backdrop-blur-xl border-r border-gray-200/50 shadow-xl transition-transform duration-300 ease-in-out flex flex-col`}>
        <div className="p-6 border-b border-gray-200/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
              <StickyNote className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                NotesHub
              </h1>
              <p className="text-xs text-gray-500">Organize your thoughts</p>
            </div>
          </div>
        </div>
        
        <nav className="flex-1 p-4 overflow-y-auto">
          <div className="space-y-2">
            {categories.map(category => {
              const Icon = categoryIcons[category];
              const count = category === "All Notes" 
                ? notes.length 
                : notes.filter(n => n.category === category).length;
              
              return (
                <button
                  key={category}
                  onClick={() => {
                    setSelectedCategory(category);
                    setIsSidebarOpen(false);
                  }}
                  className={`w-full text-left px-4 py-3 rounded-xl transition-all duration-200 ${
                    selectedCategory === category
                      ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg scale-105'
                      : 'text-gray-700 hover:bg-gray-100 hover:scale-102'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Icon className="w-5 h-5" />
                      <span className="font-medium">{category}</span>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      selectedCategory === category 
                        ? 'bg-white/20' 
                        : 'bg-gray-200'
                    }`}>
                      {count}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-8 p-4 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl border border-blue-200/50">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-blue-600" />
              <h3 className="font-semibold text-gray-800 text-sm">Quick Stats</h3>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Total Notes</span>
                <span className="font-bold text-blue-600">{notes.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Pinned</span>
                <span className="font-bold text-purple-600">{notes.filter(n => n.pinned).length}</span>
              </div>
            </div>
          </div>
        </nav>

        <div className="p-4 border-t border-gray-200/50">
          <button
            onClick={() => openModal()}
            className="w-full flex items-center justify-center gap-2 px-4 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:shadow-xl transition-all duration-200 font-medium hover:scale-105"
          >
            <Plus className="w-5 h-5" />
            Create New Note
          </button>
        </div>
      </aside>

      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Enhanced Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Enhanced Header */}
        <header className="bg-white/80 backdrop-blur-xl border-b border-gray-200/50 p-4 lg:p-6 shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="lg:hidden p-2 hover:bg-gray-100 rounded-xl transition-colors"
            >
              <Menu className="w-6 h-6" />
            </button>
            
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search your notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/50 backdrop-blur-sm shadow-sm"
              />
            </div>

            <button
              onClick={() => openModal()}
              className="hidden sm:flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:shadow-lg transition-all duration-200 font-medium hover:scale-105"
            >
              <Plus className="w-5 h-5" />
              New Note
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                {selectedCategory}
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                {sortedNotes.length} {sortedNotes.length === 1 ? 'note' : 'notes'} found
              </p>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="title">A-Z</option>
              </select>

              <div className="flex bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`p-2 rounded-lg transition-colors ${viewMode === "grid" ? 'bg-white shadow-sm' : 'hover:bg-gray-200'}`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <rect x="3" y="3" width="7" height="7" rx="1"></rect>
                    <rect x="14" y="3" width="7" height="7" rx="1"></rect>
                    <rect x="14" y="14" width="7" height="7" rx="1"></rect>
                    <rect x="3" y="14" width="7" height="7" rx="1"></rect>
                  </svg>
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={`p-2 rounded-lg transition-colors ${viewMode === "list" ? 'bg-white shadow-sm' : 'hover:bg-gray-200'}`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <line x1="8" y1="6" x2="21" y2="6"></line>
                    <line x1="8" y1="12" x2="21" y2="12"></line>
                    <line x1="8" y1="18" x2="21" y2="18"></line>
                    <line x1="3" y1="6" x2="3.01" y2="6"></line>
                    <line x1="3" y1="12" x2="3.01" y2="12"></line>
                    <line x1="3" y1="18" x2="3.01" y2="18"></line>
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Enhanced Notes Display */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-6">
          {sortedNotes.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-500">
              <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-purple-100 rounded-3xl flex items-center justify-center mb-6 shadow-lg">
                <Folder className="w-12 h-12 text-blue-500" />
              </div>
              <p className="text-xl font-semibold text-gray-700 mb-2">No notes yet</p>
              <p className="text-sm text-gray-500 mb-6">Create your first note to get started</p>
              <button
                onClick={() => openModal()}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:shadow-lg transition-all duration-200 font-medium"
              >
                <Plus className="w-5 h-5" />
                Create Note
              </button>
            </div>
          ) : (
            <div className={viewMode === "grid" 
              ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5" 
              : "space-y-4"
            }>
              {sortedNotes.map(note => {
                const duplicates = getDuplicateCount(note.title, note.category, note.id);
                const colorClass = getColorClass(note.color);
                const accentClass = getAccentClass(note.color);
                
                return (
                  <div
                    key={note.id}
                    className={`${colorClass} ${viewMode === "list" ? 'flex items-start' : ''} rounded-2xl border-2 p-5 hover:shadow-2xl transition-all duration-300 cursor-pointer group relative overflow-hidden`}
                  >
                    <div className={`absolute top-0 left-0 w-full h-1 ${accentClass}`}></div>
                    
                    <div onClick={() => openModal(note)} className="flex-1">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            {note.pinned && (
                              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                            )}
                            <h3 className="font-bold text-gray-900 text-lg line-clamp-2">
                              {note.title}
                            </h3>
                          </div>
                          {duplicates > 0 && (
                            <span className="inline-block px-2 py-1 bg-yellow-200 text-yellow-800 text-xs rounded-full font-medium">
                              Duplicate Title
                            </span>
                          )}
                        </div>
                      </div>
                      
                      <p className="text-sm text-gray-700 line-clamp-3 mb-4 leading-relaxed">
                        {note.description}
                      </p>
                      
                      <div className="flex items-center justify-between text-xs">
                        <span className={`px-3 py-1 ${accentClass} text-white rounded-full font-medium`}>
                          {note.category}
                        </span>
                        <div className="flex items-center gap-1 text-gray-600">
                          <Clock className="w-3 h-3" />
                          <span>{formatDate(note.createdAt)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          togglePin(note.id);
                        }}
                        className={`p-2 ${note.pinned ? 'bg-yellow-400' : 'bg-white'} rounded-lg shadow-lg hover:scale-110 transition-transform`}
                      >
                        <Star className={`w-4 h-4 ${note.pinned ? 'fill-white text-white' : 'text-gray-700'}`} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openModal(note);
                        }}
                        className="p-2 bg-blue-500 text-white rounded-lg shadow-lg hover:bg-blue-600 hover:scale-110 transition-transform"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteConfirm(note.id);
                        }}
                        className="p-2 bg-red-500 text-white rounded-lg shadow-lg hover:bg-red-600 hover:scale-110 transition-transform"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Enhanced Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-40 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-gradient-to-r from-blue-500 to-purple-600 p-6 flex items-center justify-between rounded-t-2xl">
              <h2 className="text-2xl font-bold text-white">
                {editingNote ? 'Edit Note' : 'Create New Note'}
              </h2>
              <button
                onClick={closeModal}
                className="p-2 hover:bg-white/20 rounded-xl transition-colors"
              >
                <X className="w-6 h-6 text-white" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Title *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="Enter a catchy title..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Category *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  >
                    {categories.filter(c => c !== "All Notes").map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Color Theme
                  </label>
                  <div className="flex gap-2 flex-wrap">
                    {colorOptions.map(color => (
                      <button
                        key={color.name}
                        onClick={() => setFormData({...formData, color: color.name})}
                        className={`w-10 h-10 rounded-xl ${color.accent} transition-all ${
                          formData.color === color.name 
                            ? 'ring-4 ring-offset-2 ring-gray-400 scale-110' 
                            : 'hover:scale-110'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Description *
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent min-h-[180px] resize-y transition-all"
                  placeholder="What's on your mind?"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleSubmit}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:shadow-xl transition-all duration-200 font-semibold hover:scale-105"
                >
                  <Save className="w-5 h-5" />
                  {editingNote ? 'Update Note' : 'Create Note'}
                </button>
                <button
                  onClick={closeModal}
                  className="px-6 py-4 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-all font-semibold hover:scale-105"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Delete Confirmation */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-8 h-8 text-red-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2 text-center">Delete Note?</h3>
            <p className="text-gray-600 mb-6 text-center">
              This action cannot be undone. The note will be permanently deleted.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="flex-1 px-4 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-all font-semibold hover:scale-105"
              >
                Delete
              </button>
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 px-4 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-all font-semibold hover:scale-105"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotesApp;