/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  X, 
  Moon, 
  Sun, 
  StickyNote, 
  AlertCircle,
  CheckCircle2,
  Calendar,
  Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
interface Note {
  id: string;
  text: string;
  createdAt: number;
}

interface SnackBar {
  message: string;
  type: 'success' | 'error' | 'info';
  id: number;
}

// --- App Component ---
export default function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [searchText, setSearchText] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [currentNote, setCurrentNote] = useState<Note | null>(null);
  const [inputText, setInputText] = useState('');
  const [snackBars, setSnackBars] = useState<SnackBar[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // --- Initialization ---
  useEffect(() => {
    // Load notes from localStorage
    const savedNotes = localStorage.getItem('snapnote_notes');
    if (savedNotes) {
      try {
        setNotes(JSON.parse(savedNotes));
      } catch (e) {
        console.error('Failed to parse notes', e);
      }
    }
    
    // Load theme
    const savedTheme = localStorage.getItem('snapnote_theme');
    if (savedTheme === 'dark') setIsDarkMode(true);
    
    // Simulate initial loading
    setTimeout(() => setIsLoading(false), 800);
  }, []);

  // --- Persist Notes ---
  useEffect(() => {
    localStorage.setItem('snapnote_notes', JSON.stringify(notes));
  }, [notes]);

  // --- Persist Theme ---
  useEffect(() => {
    localStorage.setItem('snapnote_theme', isDarkMode ? 'dark' : 'light');
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // --- SnackBar Helper ---
  const showSnackBar = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now();
    setSnackBars(prev => [...prev, { message, type, id }]);
    setTimeout(() => {
      setSnackBars(prev => prev.filter(sb => sb.id !== id));
    }, 3000);
  };

  // --- Actions ---
  const addNote = () => {
    if (!inputText.trim()) {
      showSnackBar('يرجى كتابة نص الملاحظة أولاً', 'error');
      return;
    }
    const newNote: Note = {
      id: crypto.randomUUID(),
      text: inputText,
      createdAt: Date.now(),
    };
    setNotes(prev => [newNote, ...prev]);
    setInputText('');
    setIsAddModalOpen(false);
    showSnackBar('تمت إضافة الملاحظة بنجاح');
  };

  const updateNote = () => {
    if (!currentNote || !inputText.trim()) return;
    setNotes(prev => prev.map(n => n.id === currentNote.id ? { ...n, text: inputText } : n));
    setInputText('');
    setCurrentNote(null);
    setIsEditModalOpen(false);
    showSnackBar('تم تعديل الملاحظة بنجاح');
  };

  const deleteNote = () => {
    if (!currentNote) return;
    setNotes(prev => prev.filter(n => n.id !== currentNote.id));
    setCurrentNote(null);
    setIsDeleteConfirmOpen(false);
    showSnackBar('تم حذف الملاحظة بنجاح', 'info');
  };

  // --- Filters ---
  const filteredNotes = useMemo(() => {
    return notes
      .filter(n => n.text.toLowerCase().includes(searchText.toLowerCase()))
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [notes, searchText]);

  // --- Formatter ---
  const formatDate = (timestamp: number) => {
    return new Intl.DateTimeFormat('ar-EG', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).format(new Date(timestamp));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-950 font-sans" dir="rtl">
        <div className="flex flex-col items-center gap-4">
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
            className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full shadow-lg shadow-indigo-500/20"
          />
          <p className="text-slate-600 dark:text-slate-400 font-medium animate-pulse">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen font-sans ${isDarkMode ? 'dark' : ''} bg-[#F8FAFC] dark:bg-slate-950 transition-colors duration-300`} dir="rtl">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#6366F1] text-white shadow-md transition-colors duration-300">
        <div className="max-w-6xl mx-auto px-10 py-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold">
              SnapNote 📝
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden md:block bg-[#EEF2FF] border border-[#C7D2FE] rounded-xl px-5 py-2 text-[#4338CA] font-semibold text-sm">
              إجمالي الملاحظات: {notes.length}
            </div>
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2.5 rounded-full hover:bg-white/10 text-white transition-all active:scale-90"
              title={isDarkMode ? 'الوضع الفاتح' : 'الوضع الداكن'}
            >
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Search Container */}
      <div className="bg-white dark:bg-slate-900 border-b border-[#E2E8F0] dark:border-slate-800 transition-colors">
        <div className="max-w-6xl mx-auto px-10 py-5 flex gap-4 items-center">
          <div className="relative flex-1 group">
            <input 
              type="text"
              placeholder="ابحث في ملاحظاتك..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="w-full bg-[#F8FAFC] dark:bg-slate-800 border-2 border-[#F1F5F9] dark:border-slate-700 rounded-xl py-3 px-5 outline-none focus:border-[#6366F1] dark:text-white transition-all text-base"
            />
          </div>
          <div className="text-slate-400">
            <Search className="w-6 h-6" />
          </div>
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-10 py-8 pb-32">
        {/* Note: Stats card removed from here as it's now in the header */}

        {/* Notes List */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredNotes.length > 0 ? (
              filteredNotes.map((note) => (
                <motion.div
                  key={note.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, x: 100 }}
                  transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                  className="bg-white dark:bg-slate-900 border border-[#F1F5F9] dark:border-slate-800 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between h-[200px]"
                >
                  <div className="overflow-hidden">
                    <p className="text-slate-800 dark:text-slate-200 text-base leading-relaxed line-clamp-4">
                      {note.text}
                    </p>
                  </div>
                  
                  <div className="mt-auto pt-3 border-t border-[#F1F5F9] dark:border-slate-800 flex justify-between items-center">
                    <div className="text-[12px] text-slate-500 dark:text-slate-500 font-medium">
                      {formatDate(note.createdAt)}
                    </div>
                    
                    <div className="flex gap-2">
                      <button 
                        onClick={() => {
                          setCurrentNote(note);
                          setInputText(note.text);
                          setIsEditModalOpen(true);
                        }}
                        className="p-1.5 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 text-slate-500 hover:text-[#6366F1] hover:bg-[#E0E7FF] dark:hover:bg-indigo-900/40 transition-all"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => {
                          setCurrentNote(note);
                          setIsDeleteConfirmOpen(true);
                        }}
                        className="p-1.5 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 text-slate-500 hover:text-red-500 hover:bg-[#FEE2E2] dark:hover:bg-red-900/40 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-20 text-center"
              >
                <div className="w-24 h-24 bg-slate-100 dark:bg-slate-800/50 rounded-full flex items-center justify-center mb-6 text-slate-300 dark:text-slate-700">
                  <StickyNote className="w-12 h-12" />
                </div>
                <h3 className="text-xl font-bold text-slate-600 dark:text-slate-400 mb-2">لا توجد ملاحظات</h3>
                <p className="text-slate-400 dark:text-slate-500 max-w-xs mx-auto">
                  {searchText ? 'لم نجد أي ملاحضة تطابق بحثك.' : 'ابدأ بإضافة ملاحظة جديدة بالنقر على الزر في الأسفل.'}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* FAB - Floating Action Button */}
      <div className="fixed bottom-10 left-10 z-50">
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            setInputText('');
            setIsAddModalOpen(true);
          }}
          className="w-16 h-16 bg-[#6366F1] text-white rounded-full shadow-[0_10px_15px_-3px_rgba(99,102,241,0.4)] flex items-center justify-center group relative overflow-hidden"
        >
          <Plus className="w-8 h-8 relative z-10" />
        </motion.button>
      </div>

      {/* Modals Container */}
      <AnimatePresence>
        {(isAddModalOpen || isEditModalOpen) && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setIsAddModalOpen(false);
                setIsEditModalOpen(false);
                setInputText('');
              }}
              className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="p-6 pb-2 flex items-center justify-between">
                <h3 className="text-xl font-bold dark:text-white">
                  {isAddModalOpen ? 'ملاحظة جديدة' : 'تعديل الملاحظة'}
                </h3>
                <button 
                  onClick={() => {
                    setIsAddModalOpen(false);
                    setIsEditModalOpen(false);
                    setInputText('');
                  }}
                  className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-6">
                <textarea 
                  autoFocus
                  placeholder="اكتب ملاحظتك هنا..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="w-full h-48 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl p-4 outline-none focus:ring-2 focus:ring-indigo-500/50 dark:text-white transition-all text-lg resize-none"
                />
              </div>

              <div className="p-6 pt-0 flex gap-3">
                <button 
                  onClick={isAddModalOpen ? addNote : updateNote}
                  className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-500/20 hover:bg-indigo-700 transition-all active:scale-95"
                >
                  {isAddModalOpen ? 'إضافة الملاحظة' : 'حفظ التعديلات'}
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {isDeleteConfirmOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDeleteConfirmOpen(false)}
              className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-8 text-center"
            >
              <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertCircle className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold mb-2 dark:text-white">هل أنت متأكد؟</h3>
              <p className="text-slate-500 dark:text-slate-400 mb-8">
                لن تتمكن من استرجاع هذه الملاحظة بعد حذفها.
              </p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setIsDeleteConfirmOpen(false)}
                  className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-2xl font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-all active:scale-95"
                >
                  إلغاء
                </button>
                <button 
                  onClick={deleteNote}
                  className="flex-1 py-4 bg-red-600 text-white rounded-2xl font-bold shadow-lg shadow-red-500/20 hover:bg-red-700 transition-all active:scale-95"
                >
                  حذف
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Snackbars */}
      <div className="fixed bottom-8 right-8 z-[100] flex flex-col gap-2 pointer-events-none">
        <AnimatePresence>
          {snackBars.map((sb) => (
            <motion.div
              key={sb.id}
              initial={{ opacity: 0, x: 100, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 100, scale: 0.9 }}
              className={`
                flex items-center gap-3 px-6 py-4 rounded-2xl shadow-xl min-w-[280px] pointer-events-auto
                ${sb.type === 'success' ? 'bg-emerald-600 text-white shadow-emerald-500/20' : ''}
                ${sb.type === 'error' ? 'bg-red-600 text-white shadow-red-500/20' : ''}
                ${sb.type === 'info' ? 'bg-indigo-600 text-white shadow-indigo-500/20' : ''}
              `}
            >
              {sb.type === 'success' && <CheckCircle2 className="w-5 h-5 flex-shrink-0" />}
              {sb.type === 'error' && <AlertCircle className="w-5 h-5 flex-shrink-0" />}
              <span className="font-bold">{sb.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
