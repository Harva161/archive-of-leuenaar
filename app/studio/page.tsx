"use client";

import { useState, useEffect, useRef } from "react";

export default function AdminStudio() {
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [pinInput, setPinInput] = useState("");
  
  const [statusMsg, setStatusMsg] = useState({ message: "SYSTEM READY", type: "info" });
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Default status sudah ONGOING di sini
  const [bookData, setBookData] = useState({
    bookId: "", title: "", synopsis: "", lang: "id", status: "ONGOING"
  });

  const [chapterData, setChapterData] = useState({
    bookId: "", chapterId: "", lang: "id", title: "", status: "ONGOING", content: ""
  });

  useEffect(() => {
    if (sessionStorage.getItem("studio_access") === "granted") setIsAuthorized(true);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === "0990") {
      sessionStorage.setItem("studio_access", "granted");
      setIsAuthorized(true);
      showMessage("ACCESS GRANTED", "success");
    } else {
      alert("ACCESS DENIED: INCORRECT PIN");
      setPinInput("");
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("studio_access");
    window.location.reload();
  };

  const showMessage = (msg: string, type: "success" | "error" | "info") => {
    setStatusMsg({ message: msg, type });
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setStatusMsg({ message: "SYSTEM READY", type: "info" });
    }, 4000);
  };

  const handleSave = async (data: any, isBookOnly: boolean) => {
    if (!data.bookId) return showMessage("ERROR: BOOK ID IS REQUIRED", "error");
    
    showMessage("PROCESSING ENCODE...", "info");
    try {
      const res = await fetch("/api/save-chapter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Data status ikut terkirim di sini secara otomatis
        body: JSON.stringify({ ...data, isBookOnly }),
      });
      const result = await res.json();
      if (res.ok) showMessage(`SUCCESS: ${result.message}`, "success");
      else showMessage(`ERROR: ${result.message}`, "error");
    } catch (err) {
      showMessage("ERROR: API UNREACHABLE", "error");
    }
  };

  const handleDelete = async (bookId: string, chapterId: string, lang: string, deleteAll: boolean) => {
    if (!bookId) return showMessage("ERROR: BOOK ID IS REQUIRED TO DELETE", "error");
    if (!deleteAll && !chapterId) return showMessage("ERROR: CHAPTER ID IS REQUIRED TO DELETE", "error");

    const confirmMsg = deleteAll 
      ? `WARNING: PURGE ENTIRE BOOK ${bookId}?\nThis cannot be undone.` 
      : `WARNING: ERASE CHAPTER ${chapterId} IN BOOK ${bookId}?`;
    
    if (!confirm(confirmMsg)) return;

    showMessage("EXECUTING DELETION...", "info");
    try {
      const res = await fetch("/api/delete-archive", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookId, chapterId, lang, deleteAll }),
      });
      const result = await res.json();
      if (res.ok) showMessage(`SUCCESS: ${result.message}`, "success");
      else showMessage(`ERROR: ${result.message}`, "error");
    } catch (err) {
      showMessage("ERROR: DELETE API UNREACHABLE", "error");
    }
  };

  const statusColor = 
    statusMsg.type === "success" ? "text-green-500" : 
    statusMsg.type === "error" ? "text-red-500" : 
    "text-gray-400";

  if (!isAuthorized) {
    return (
      <main className="min-h-screen bg-[#080808] flex items-center justify-center p-6 font-mono">
        <form onSubmit={handleLogin} className="max-w-md w-full border border-gray-900 bg-[#0b0b0b] p-10 shadow-2xl">
          <h1 className="text-xl text-gray-200 tracking-[0.3em] uppercase mb-2 text-center">Security Gate</h1>
          <p className="text-[10px] text-gray-600 uppercase text-center mb-8">Authorization Required</p>
          <input 
            type="password" 
            autoFocus 
            placeholder="****"
            className="w-full bg-black border border-gray-800 p-4 text-center text-2xl text-white outline-none mb-6 tracking-[1em] focus:border-gray-500 transition-colors" 
            value={pinInput} 
            onChange={(e) => setPinInput(e.target.value)} 
          />
          <button className="w-full bg-gray-200 text-black py-3 uppercase text-xs font-bold tracking-widest hover:bg-white transition-colors">
            Authorize Access
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080808] text-gray-400 font-mono p-6 md:p-12 space-y-12 pb-32">
      <header className="max-w-5xl mx-auto flex justify-between items-end border-b border-gray-900 pb-6">
        <div>
          <h1 className="text-2xl text-gray-200 tracking-[0.3em] uppercase">Archive Studio</h1>
          <p className="text-[10px] text-gray-600 mt-2 uppercase"> Author Terminal</p>
        </div>
        <div className="text-right">
          <p className="text-[9px] text-gray-600 uppercase mb-1">System Status:</p>
          <p className={`text-[12px] font-bold tracking-widest uppercase transition-colors duration-300 ${statusColor}`}>
            {statusMsg.message}
          </p>
          <button onClick={handleLogout} className="text-[9px] mt-3 text-gray-700 hover:text-red-500 underline uppercase transition-colors">
            [ LOCK STUDIO ]
          </button>
        </div>
      </header>

      {/* --- 1. BOOK MANAGER --- */}
      <section className="max-w-5xl mx-auto border border-blue-900/30 p-6 md:p-8 bg-[#0b0b0b]">
        <h2 className="text-blue-500 mb-6 tracking-widest text-xs uppercase">1. Book Master Manager</h2>
        {/* Form Grid diperbarui untuk menampung fitur Status */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
          <input 
            placeholder="BOOK ID (e.g. 01)" 
            className="bg-black border border-gray-800 p-3 text-white outline-none focus:border-gray-500" 
            value={bookData.bookId} 
            onChange={e => setBookData({...bookData, bookId: e.target.value})} 
          />
          <input 
            placeholder="BOOK TITLE" 
            className="bg-black border border-gray-800 p-3 text-white outline-none focus:border-gray-500 md:col-span-2" 
            value={bookData.title} 
            onChange={e => setBookData({...bookData, title: e.target.value})} 
          />
          <select 
            className="bg-black border border-gray-800 p-3 text-white outline-none focus:border-gray-500" 
            value={bookData.lang} 
            onChange={e => setBookData({...bookData, lang: e.target.value})}
          >
            <option value="id">Lang: ID</option>
            <option value="en">Lang: EN</option>
          </select>
          <select 
            className="bg-black border border-gray-800 p-3 text-white outline-none focus:border-gray-500" 
            value={bookData.status} 
            onChange={e => setBookData({...bookData, status: e.target.value})}
          >
            <option value="ONGOING">ONGOING</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="HIATUS">HIATUS</option>
            <option value="DROPPED">DROPPED</option>
          </select>
        </div>
        <textarea 
          placeholder="BOOK DESCRIPTION / SYNOPSIS" 
          className="w-full bg-black border border-gray-800 p-4 text-white outline-none focus:border-gray-500 mb-6 font-serif" 
          rows={3} 
          value={bookData.synopsis} 
          onChange={e => setBookData({...bookData, synopsis: e.target.value})} 
        />
        <div className="flex justify-between items-center border-t border-gray-900 pt-6">
          <button onClick={() => handleDelete(bookData.bookId, "", bookData.lang, true)} className="border border-red-900/50 text-red-700 px-6 py-2 uppercase text-[10px] tracking-widest hover:bg-red-900 hover:text-white transition-colors">
            Purge Entire Book
          </button>
          <button onClick={() => handleSave(bookData, true)} className="bg-blue-900/20 border border-blue-900 text-blue-400 px-8 py-2 uppercase text-[10px] tracking-widest font-bold hover:bg-blue-900 hover:text-white transition-colors">
            Register Book
          </button>
        </div>
      </section>

      {/* --- 2. CHAPTER MANAGER --- */}
      <section className="max-w-5xl mx-auto border border-gray-900 p-6 md:p-8 bg-[#0b0b0b]">
        <h2 className="text-gray-500 mb-6 tracking-widest text-xs uppercase">2. Chapter Content Manager</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <input placeholder="BOOK ID (e.g. 01)" className="bg-black border border-gray-800 p-3 text-white outline-none focus:border-gray-500" value={chapterData.bookId} onChange={e => setChapterData({...chapterData, bookId: e.target.value})} />
          <input placeholder="CH ID (e.g. 01)" className="bg-black border border-gray-800 p-3 text-white outline-none focus:border-gray-500" value={chapterData.chapterId} onChange={e => setChapterData({...chapterData, chapterId: e.target.value})} />
          <input placeholder="CH TITLE" className="bg-black border border-gray-800 p-3 text-white outline-none focus:border-gray-500" value={chapterData.title} onChange={e => setChapterData({...chapterData, title: e.target.value})} />
          <select className="bg-black border border-gray-800 p-3 text-white outline-none focus:border-gray-500" value={chapterData.lang} onChange={e => setChapterData({...chapterData, lang: e.target.value})}>
            <option value="id">Lang: ID</option><option value="en">Lang: EN</option>
          </select>
        </div>
        <textarea placeholder="STORY CONTENT (Markdown Supported)" className="w-full bg-black border border-gray-800 p-6 text-white outline-none focus:border-gray-500 mb-6 font-serif text-lg leading-relaxed" rows={12} value={chapterData.content} onChange={e => setChapterData({...chapterData, content: e.target.value})} />
        <div className="flex justify-between items-center border-t border-gray-900 pt-6">
          <button onClick={() => handleDelete(chapterData.bookId, chapterData.chapterId, chapterData.lang, false)} className="border border-red-900/30 text-red-900/60 px-6 py-2 uppercase text-[10px] tracking-widest hover:bg-red-900 hover:text-white transition-colors">
            Erase Chapter
          </button>
          <button onClick={() => handleSave(chapterData, false)} className="bg-gray-200 text-black px-12 py-2 uppercase text-[11px] tracking-widest font-bold hover:bg-white transition-colors">
            Encode Chapter
          </button>
        </div>
      </section>

    </main>
  );
}