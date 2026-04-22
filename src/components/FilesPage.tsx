import { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { format } from 'date-fns';
import { Upload, FolderOpen, File, Download, Search, Image, Film, Music, FileText, Archive } from 'lucide-react';

export default function FilesPage() {
  const { users, uploadFile, getFilesByFolder } = useApp();
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [search, setSearch] = useState('');
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());
  const fileInputRef = useRef<HTMLInputElement>(null);

  const folders = getFilesByFolder();
  const allDates = Object.keys(folders).sort((a, b) => b.localeCompare(a));

  const toggleFolder = (date: string) => {
    setExpandedFolders(prev => {
      const next = new Set(prev);
      if (next.has(date)) next.delete(date); else next.add(date);
      return next;
    });
  };

  const handleFiles = async (files: FileList) => {
    setUploading(true);
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      setUploadProgress(Math.round(((i + 1) / files.length) * 100));
      await new Promise<void>((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          uploadFile(file, e.target?.result as string);
          resolve();
        };
        reader.readAsDataURL(file);
      });
      await new Promise(r => setTimeout(r, 200));
    }
    setUploading(false);
    setUploadProgress(0);
    // Auto-expand today's folder
    const today = format(new Date(), 'yyyy-MM-dd');
    setExpandedFolders(prev => new Set([...prev, today]));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files.length) handleFiles(e.dataTransfer.files);
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) return <Image className="w-5 h-5 file-image" />;
    if (type.startsWith('video/')) return <Film className="w-5 h-5 file-video" />;
    if (type.startsWith('audio/')) return <Music className="w-5 h-5 file-audio" />;
    if (type.includes('pdf')) return <FileText className="w-5 h-5 file-pdf" />;
    if (type.includes('zip') || type.includes('rar') || type.includes('7z')) return <Archive className="w-5 h-5 file-zip" />;
    return <File className="w-5 h-5 file-default" />;
  };

  const getUploader = (id: string) => users.find(u => u.id === id)?.displayName || 'غير معروف';

  const filteredFolders = allDates.filter(date => {
    if (!search) return true;
    return (folders[date] || []).some(f => f.originalName.toLowerCase().includes(search.toLowerCase()));
  });

  const totalFiles = Object.values(folders).reduce((sum, f) => sum + f.length, 0);
  const totalSize = Object.values(folders).flat().reduce((sum, f) => sum + f.size, 0);

  return (
    <div className="p-4 md:p-6 space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white">مدير الملفات</h1>
          <p className="text-slate-500 text-sm mt-0.5">{totalFiles} ملف • {formatSize(totalSize)} إجمالي</p>
        </div>
        <button onClick={() => fileInputRef.current?.click()} className="btn-primary px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2">
          <Upload className="w-5 h-5" />
          <span className="hidden sm:inline">رفع ملف</span>
        </button>
      </div>

      {/* Upload Zone */}
      <div
        onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`rounded-2xl p-8 text-center cursor-pointer transition-all border-2 border-dashed ${isDragging ? 'border-indigo-400 bg-indigo-500/10 scale-[1.02]' : 'border-slate-700 hover:border-indigo-600 hover:bg-indigo-500/5'}`}
      >
        <input ref={fileInputRef} type="file" multiple className="hidden" onChange={e => e.target.files && handleFiles(e.target.files)} />
        {uploading ? (
          <div className="space-y-3">
            <div className="w-12 h-12 border-4 border-indigo-400 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-indigo-400 font-medium">جاري الرفع... {uploadProgress}%</p>
            <div className="w-48 mx-auto h-2 rounded-full" style={{ background: '#1e293b' }}>
              <div className="progress-bar h-full rounded-full" style={{ width: `${uploadProgress}%` }} />
            </div>
          </div>
        ) : (
          <>
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3 transition-all ${isDragging ? 'animate-bounce' : 'animate-float'}`}
              style={{ background: 'rgba(99,102,241,0.2)' }}>
              <Upload className="w-7 h-7 text-indigo-400" />
            </div>
            <p className="text-white font-bold mb-1">{isDragging ? 'اسحب هنا للرفع' : 'اسحب وأفلت الملفات أو اضغط للاختيار'}</p>
            <p className="text-slate-500 text-sm">جميع أنواع الملفات مدعومة • يُحفظ تلقائياً بتاريخ اليوم</p>
          </>
        )}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="بحث في الملفات..."
          className="input-dark w-full rounded-xl px-4 py-3 pr-10 text-sm"
        />
      </div>

      {/* Folders */}
      <div className="space-y-3">
        {filteredFolders.length === 0 ? (
          <div className="glass rounded-2xl p-10 text-center">
            <FolderOpen className="w-12 h-12 text-slate-700 mx-auto mb-3" />
            <p className="text-slate-500">لا توجد ملفات</p>
          </div>
        ) : filteredFolders.map(date => {
          const dateFiles = search
            ? (folders[date] || []).filter(f => f.originalName.toLowerCase().includes(search.toLowerCase()))
            : (folders[date] || []);
          const isExpanded = expandedFolders.has(date);
          const isToday = date === format(new Date(), 'yyyy-MM-dd');
          const folderSize = dateFiles.reduce((s, f) => s + f.size, 0);

          return (
            <div key={date} className="glass rounded-2xl overflow-hidden">
              <button
                onClick={() => toggleFolder(date)}
                className="w-full flex items-center gap-3 p-4 hover:bg-slate-800/30 transition-all"
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: isToday ? 'rgba(99,102,241,0.2)' : 'rgba(30,41,59,0.8)' }}>
                  <FolderOpen className={`w-5 h-5 ${isToday ? 'text-indigo-400' : 'text-yellow-500'}`} />
                </div>
                <div className="flex-1 text-right">
                  <div className="flex items-center gap-2">
                    <p className="text-white font-bold">{date}</p>
                    {isToday && (
                      <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: 'rgba(99,102,241,0.2)', color: '#a5b4fc' }}>اليوم</span>
                    )}
                  </div>
                  <p className="text-slate-500 text-xs">{dateFiles.length} ملف • {formatSize(folderSize)}</p>
                </div>
                <span className="text-slate-500 text-sm transition-transform" style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)' }}>▼</span>
              </button>

              {isExpanded && dateFiles.length > 0 && (
                <div className="px-4 pb-4 space-y-2" style={{ borderTop: '1px solid #1e293b' }}>
                  <div className="pt-3" />
                  {dateFiles.map(file => (
                    <div key={file.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-800/50 transition-all group"
                      style={{ background: 'rgba(15,23,42,0.5)' }}>
                      <div className="flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: '#1e293b' }}>
                        {getFileIcon(file.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-medium truncate">{file.originalName}</p>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span>{formatSize(file.size)}</span>
                          <span>•</span>
                          <span>{getUploader(file.uploadedBy)}</span>
                          <span>•</span>
                          <span>{format(new Date(file.uploadedAt), 'HH:mm')}</span>
                        </div>
                      </div>
                      <a
                        href={file.dataUrl}
                        download={file.originalName}
                        className="opacity-0 group-hover:opacity-100 transition-opacity p-2 rounded-lg hover:bg-slate-700"
                        style={{ color: '#6366f1' }}
                      >
                        <Download className="w-4 h-4" />
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
