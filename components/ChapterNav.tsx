"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface ChapterNavProps {
  bookId: string;
  currentId: string;
  allChapters: string[];
  lang: string;
}

export default function ChapterNav({ bookId, currentId, allChapters, lang }: ChapterNavProps) {
  const router = useRouter();
  const [readChapters, setReadChapters] = useState<string[]>([]);

  useEffect(() => {
    const storageKey = `read_history_${bookId}`;
    const storedData = localStorage.getItem(storageKey);
    let history = storedData ? JSON.parse(storedData) : [];

    if (!history.includes(currentId)) {
      history.push(currentId);
      localStorage.setItem(storageKey, JSON.stringify(history));
    }

    setReadChapters(history);
  }, [bookId, currentId]);

  // Fungsi untuk bikin teks jadi coret-coret pakai Unicode
  const strikeText = (text: string) => {
    return text.split('').map(char => char + '\u0336').join('');
  };

  return (
    <div className="relative inline-block">
      <p className="text-[9px] text-gray-600 font-mono mb-1 tracking-[0.2em]">Chapter:</p>
      
      <div className="relative">
        <select 
          value={currentId}
          onChange={(e) => router.push(`/novel/${bookId}/${e.target.value}?lang=${lang}`)}
          className="appearance-none bg-transparent border border-gray-800 text-gray-400 font-mono text-[11px] px-3 py-1.5 pr-10 tracking-widest uppercase hover:border-gray-500 hover:text-gray-200 transition-all cursor-pointer focus:outline-none"
        >
          {allChapters.map((ch) => {
            const isRead = readChapters.includes(ch);
            const label = `CHAPTER ${ch}`;
            
            return (
              <option key={ch} value={ch} className="bg-[#0b0b0b] text-gray-400">
                {/* Kalau sudah dibaca dan bukan halaman yang lagi dibuka, kasih efek coret */}
                {isRead && ch !== currentId ? strikeText(label) : label}
              </option>
            );
          })}
        </select>

        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
          <svg className="h-3 w-3 fill-current" viewBox="0 0 20 20">
            <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
          </svg>
        </div>
      </div>
    </div>
  );
}