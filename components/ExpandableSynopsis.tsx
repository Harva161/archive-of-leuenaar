"use client";

import { useState } from "react";

export default function ExpandableSynopsis({ text }: { text: string }) {
  const [isExpanded, setIsExpanded] = useState(false);
  
  // Batas karakter sebelum dipotong (lu bisa atur ini, 150 ideal)
  const maxLength = 150;

  if (!text) return null;

  // Kalau teksnya emang pendek, tampilin aja semua tanpa embel-embel
  if (text.length <= maxLength) {
    return (
      <p className="text-sm md:text-base text-gray-600 group-hover:text-gray-400 leading-relaxed max-w-xl transition-colors duration-500">
        {text}
      </p>
    );
  }

  // Kalau teksnya panjang, kita potong
  return (
    <div className="text-sm md:text-base text-gray-600 group-hover:text-gray-400 leading-relaxed max-w-xl transition-colors duration-500">
      <p className="inline">
        {isExpanded ? text : `${text.slice(0, maxLength)}... `}
      </p>
      <button
        onClick={(e) => {
          e.preventDefault(); // Nahan biar gak pindah ke halaman baca
          e.stopPropagation(); // Nahan efek klik ke parent (Link)
          setIsExpanded(!isExpanded);
        }}
        className="inline-block ml-1 text-[10px] font-mono tracking-widest uppercase text-gray-500 hover:text-white transition-colors"
      >
        {isExpanded ? "[ LESS ]" : "[ MORE ]"}
      </button>
    </div>
  );
}