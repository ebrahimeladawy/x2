import { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { format } from 'date-fns';
import { Send, Paperclip, Trash2, Search, ArrowRight, Download } from 'lucide-react';

export default function ChatPage() {
  const { currentUser, users, sendMessage, deleteMessage, getConversation, activeChat, setActiveChat } = useApp();
  const [input, setInput] = useState('');
  const [search, setSearch] = useState('');
  const [uploading, setUploading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const otherUsers = users.filter(u => u.id !== currentUser?.id && !u.banned);
  const filteredUsers = otherUsers.filter(u =>
    u.displayName.toLowerCase().includes(search.toLowerCase()) ||
    u.username.toLowerCase().includes(search.toLowerCase())
  );

  const conversation = activeChat ? getConversation(currentUser!.id, activeChat) : [];
  const chatUser = users.find(u => u.id === activeChat);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation.length]);

  const handleSend = () => {
    if (!input.trim() || !activeChat) return;
    sendMessage(activeChat, input.trim());
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeChat) return;
    setUploading(true);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      sendMessage(activeChat, `📎 ${file.name}`, { url: dataUrl, name: file.name, type: file.type, size: file.size });
      setUploading(false);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) return '🖼️';
    if (type.startsWith('video/')) return '🎬';
    if (type.startsWith('audio/')) return '🎵';
    if (type.includes('pdf')) return '📄';
    if (type.includes('zip') || type.includes('rar')) return '📦';
    return '📎';
  };

  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').slice(0, 2);
  const getAvatarColor = (id: string) => {
    const colors = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#a855f7'];
    return colors[id.charCodeAt(0) % colors.length];
  };

  const getLastMessage = (userId: string) => {
    const conv = getConversation(currentUser!.id, userId);
    return conv[conv.length - 1];
  };

  return (
    <div className="h-full flex animate-fade-in" style={{ height: 'calc(100vh - 60px)' }}>
      {/* Users List */}
      <div className={`flex-shrink-0 flex flex-col ${activeChat ? 'hidden md:flex' : 'flex'}`}
        style={{ width: '280px', borderLeft: '1px solid #1e293b', background: '#0f172a' }}>
        <div className="p-4" style={{ borderBottom: '1px solid #1e293b' }}>
          <h2 className="text-white font-bold mb-3">المحادثات</h2>
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="بحث..."
              className="input-dark w-full rounded-xl px-3 py-2 pr-9 text-sm"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {filteredUsers.map(user => {
            const lastMsg = getLastMessage(user.id);
            const isActive = activeChat === user.id;
            return (
              <button
                key={user.id}
                onClick={() => setActiveChat(user.id)}
                className={`w-full flex items-center gap-3 p-4 transition-all text-right ${isActive ? '' : 'hover:bg-slate-900'}`}
                style={{
                  background: isActive ? 'rgba(99,102,241,0.15)' : undefined,
                  borderRight: isActive ? '3px solid #6366f1' : '3px solid transparent',
                  borderBottom: '1px solid #1e293b'
                }}
              >
                <div className="relative flex-shrink-0">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
                    style={{ background: getAvatarColor(user.id) }}>
                    {getInitials(user.displayName)}
                  </div>
                  <div className="online-indicator" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium text-sm truncate">{user.displayName}</p>
                  {lastMsg && (
                    <p className="text-slate-500 text-xs truncate">
                      {lastMsg.deleted ? 'تم حذف الرسالة' : lastMsg.content.slice(0, 30)}
                    </p>
                  )}
                </div>
                {lastMsg && (
                  <span className="text-slate-600 text-xs flex-shrink-0">
                    {format(new Date(lastMsg.timestamp), 'HH:mm')}
                  </span>
                )}
              </button>
            );
          })}
          {filteredUsers.length === 0 && (
            <div className="text-center py-10">
              <p className="text-slate-500 text-sm">لا يوجد مستخدمون</p>
            </div>
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className={`flex-1 flex flex-col min-w-0 ${!activeChat ? 'hidden md:flex' : 'flex'}`}>
        {!activeChat ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center mb-4 animate-float" style={{ background: 'rgba(99,102,241,0.15)' }}>
              <Send className="w-10 h-10 text-indigo-400" />
            </div>
            <h3 className="text-white font-bold text-xl mb-2">ابدأ محادثة</h3>
            <p className="text-slate-500">اختر شخصاً من القائمة للبدء في المراسلة</p>
          </div>
        ) : (
          <>
            {/* Chat Header */}
            <div className="flex items-center gap-3 p-4" style={{ borderBottom: '1px solid #1e293b', background: '#0f172a' }}>
              <button onClick={() => setActiveChat(null)} className="md:hidden p-2 rounded-lg hover:bg-slate-800 text-slate-400">
                <ArrowRight className="w-5 h-5" />
              </button>
              <div className="relative">
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
                  style={{ background: getAvatarColor(chatUser?.id || '') }}>
                  {getInitials(chatUser?.displayName || '')}
                </div>
                <div className="online-indicator" />
              </div>
              <div>
                <p className="text-white font-bold">{chatUser?.displayName}</p>
                <p className="text-green-400 text-xs">متصل الآن</p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {conversation.length === 0 ? (
                <div className="text-center py-10">
                  <p className="text-slate-500 text-sm">ابدأ المحادثة الآن 👋</p>
                </div>
              ) : conversation.map((msg, i) => {
                const isSent = msg.senderId === currentUser?.id;
                const isDeleted = msg.deleted;
                const prevMsg = conversation[i - 1];
                const showDate = !prevMsg || new Date(msg.timestamp).toDateString() !== new Date(prevMsg.timestamp).toDateString();
                return (
                  <div key={msg.id}>
                    {showDate && (
                      <div className="text-center my-3">
                        <span className="text-xs px-3 py-1 rounded-full" style={{ background: '#1e293b', color: '#64748b' }}>
                          {format(new Date(msg.timestamp), 'dd/MM/yyyy')}
                        </span>
                      </div>
                    )}
                    <div className={`flex items-end gap-2 animate-fade-in ${isSent ? 'flex-row-reverse' : 'flex-row'}`}>
                      {!isSent && (
                        <div className="w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-white text-xs font-bold"
                          style={{ background: getAvatarColor(msg.senderId) }}>
                          {getInitials(chatUser?.displayName || '')}
                        </div>
                      )}
                      <div className={`group max-w-[70%] relative ${isSent ? 'items-end' : 'items-start'} flex flex-col`}>
                        {/* File message */}
                        {msg.fileUrl && !isDeleted && (
                          <div className={`${isSent ? 'msg-sent' : 'msg-received'} p-3 max-w-xs`}>
                            {msg.fileType?.startsWith('image/') ? (
                              <div>
                                <img src={msg.fileUrl} alt={msg.fileName} className="rounded-lg max-w-full max-h-48 object-cover" />
                                <p className="text-xs mt-1 opacity-70">{msg.fileName}</p>
                              </div>
                            ) : (
                              <a href={msg.fileUrl} download={msg.fileName} className="flex items-center gap-2 no-underline">
                                <span className="text-2xl">{getFileIcon(msg.fileType || '')}</span>
                                <div className="min-w-0">
                                  <p className="text-white text-sm font-medium truncate">{msg.fileName}</p>
                                  <p className="text-xs opacity-60">{formatFileSize(msg.fileSize || 0)}</p>
                                </div>
                                <Download className="w-4 h-4 text-white opacity-70 flex-shrink-0" />
                              </a>
                            )}
                          </div>
                        )}
                        {/* Text message */}
                        {!msg.fileUrl && (
                          <div className={`px-4 py-2.5 text-sm leading-relaxed ${isSent ? 'msg-sent text-white' : 'msg-received text-slate-200'} ${isDeleted ? 'opacity-50 italic' : ''}`}>
                            {msg.content}
                          </div>
                        )}
                        <div className={`flex items-center gap-1 mt-1 ${isSent ? 'flex-row-reverse' : 'flex-row'}`}>
                          <span className="text-xs text-slate-600">{format(new Date(msg.timestamp), 'HH:mm')}</span>
                          {isSent && !isDeleted && (
                            <button
                              onClick={() => deleteMessage(msg.id)}
                              className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded text-slate-600 hover:text-red-400"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4" style={{ borderTop: '1px solid #1e293b', background: '#0f172a' }}>
              <div className="flex items-end gap-2">
                <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="flex-shrink-0 p-3 rounded-xl transition-all hover:scale-105"
                  style={{ background: 'rgba(99,102,241,0.15)', color: '#6366f1', border: '1px solid rgba(99,102,241,0.3)' }}
                >
                  <Paperclip className="w-5 h-5" />
                </button>
                <textarea
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="اكتب رسالة..."
                  rows={1}
                  className="input-dark flex-1 rounded-xl px-4 py-3 text-sm resize-none"
                  style={{ maxHeight: '120px' }}
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim()}
                  className="flex-shrink-0 p-3 rounded-xl btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="w-5 h-5" style={{ transform: 'scaleX(-1)' }} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
