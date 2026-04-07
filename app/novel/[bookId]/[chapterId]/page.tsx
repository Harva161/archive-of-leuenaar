import React from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import connectDB from "../../../../lib/mongodb";
import { Chapter } from "../../../../models/Archive";
import ChapterNav from "../../../../components/ChapterNav";
import CognitiveDebris from "../../../../components/CognitiveDebris";

const renderAnomalies = (child: React.ReactNode) => {
  if (typeof child !== 'string') return child;
  const parts = child.split(/(\[L\].*?\[\/L\]|\[G\].*?\[\/G\])/g);
  return parts.map((part, i) => {
    if (part.startsWith("[L]") && part.endsWith("[/L]")) {
      return (
        <span key={i} className="font-serif italic pl-4 md:pl-6 block text-gray-200 border-l border-gray-600 mt-6 mb-6 text-xl tracking-wide">
          {part.slice(3, -4)}
        </span>
      );
    }
    if (part.startsWith("[G]") && part.endsWith("[/G]")) {
      return (
        <span key={i} className="font-mono uppercase text-gray-500 tracking-[0.2em] block mt-6 mb-6 text-sm">
          {part.slice(3, -4)}
        </span>
      );
    }
    return part;
  });
};

export default async function NovelReader({
  params,
  searchParams,
}: {
  params: Promise<{ bookId: string; chapterId: string }>;
  searchParams: Promise<{ lang: string }>;
}) {
  const { bookId, chapterId } = await params;
  const { lang = "en" } = await searchParams;

  await connectDB();

  const chapterData = await Chapter.findOne({ bookId, chapterId, lang }).lean();

  const allChaptersData = await Chapter.find({ bookId, lang }).sort({ chapterId: 1 }).select('chapterId').lean();
  const allChapters = allChaptersData.map((ch: any) => ch.chapterId);

  if (!chapterData) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#080808] text-gray-600 font-mono text-xs tracking-widest uppercase">
        [ ERROR 404: FRAGMENT MISSING IN VAULT ]
      </main>
    );
  }

  const backText = lang === "id" ? "[ KEMBALI KE ARSIP ]" : "[ BACK TO ARCHIVES ]";

  return (
    <main className="min-h-screen bg-[#080808] text-gray-400 selection:bg-red-900 selection:text-white pb-32 relative overflow-hidden">
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] bg-[url('https://grainy-gradients.vercel.app/noise.svg')] z-0"></div>

      <nav className="max-w-2xl mx-auto pt-12 px-6 flex justify-between items-center relative z-10">
        <Link 
          href={`/?lang=${lang}`} 
          className="text-[10px] font-mono text-gray-600 hover:text-gray-300 tracking-[0.3em] transition-colors"
        >
          {backText}
        </Link>
      </nav>

      <article className="max-w-2xl mx-auto mt-20 px-6 relative z-10">
        {bookId === "01" && (
          <>
            <CognitiveDebris />
            
            {/* Scrollbar Anomali - Hanya aktif saat komponen ini dirender */}
            <style dangerouslySetInnerHTML={{__html: `
              ::-webkit-scrollbar {
                width: 4px;
              }
              ::-webkit-scrollbar-track {
                background: #080808; /* Sesuai warna background web */
              }
              ::-webkit-scrollbar-thumb {
                background: #7f1d1d; /* Merah darah gelap ala Tailwind */
              }
              ::-webkit-scrollbar-thumb:hover {
                background: #dc2626; /* Merah menyala/glitch pas disorot */
              }
            `}} />
          </>
        )}

        <header className="mb-16 border-b border-gray-900 pb-10 mt-8">
          <div className="flex justify-between items-end mb-8">
            <ChapterNav 
              bookId={bookId} 
              currentId={chapterId} 
              allChapters={allChapters} 
              lang={lang} 
            />
            
            <div className="text-right">
              <p className="text-[9px] font-mono text-gray-700 tracking-widest uppercase mb-1">DATA INTEGRITY:</p>
              {/* @ts-ignore */}
              <p className="text-[10px] font-mono text-gray-500 tracking-widest uppercase">{chapterData.status}</p>
            </div>
          </div>

          <p className="text-[10px] font-mono text-gray-600 tracking-widest mb-3 uppercase">FILE: {bookId}-{chapterId}</p>
          <h1 className="text-3xl md:text-5xl font-serif text-gray-100 leading-tight tracking-tight">
            {/* @ts-ignore */}
            {chapterData.title}
          </h1>
        </header>

        <div className="prose prose-invert prose-p:text-gray-400 prose-p:text-lg prose-p:leading-relaxed prose-strong:text-gray-200 prose-em:text-gray-300 max-w-none font-serif prose-p:first-of-type:first-letter:text-6xl prose-p:first-of-type:first-letter:font-bold prose-p:first-of-type:first-letter:text-red-700 prose-p:first-of-type:first-letter:mr-3 prose-p:first-of-type:first-letter:float-left prose-p:first-of-type:first-letter:animate-pulse">
          {/* @ts-ignore */}
          <ReactMarkdown
            components={{
              p: ({ node, children }) => {
                return (
                  <p>
                    {React.Children.map(children, child => renderAnomalies(child))}
                  </p>
                );
              }
            }}
          >
            {chapterData.content}
          </ReactMarkdown>
        </div>
      </article>
    </main>
  );
}