import Link from "next/link";
import ReactMarkdown from "react-markdown";
import connectDB from "../../../../lib/mongodb";
import { Chapter } from "../../../../models/Archive";
import ChapterNav from "../../../../components/ChapterNav";

export default async function NovelReader({
  params,
  searchParams,
}: {
  params: Promise<{ bookId: string; chapterId: string }>;
  searchParams: Promise<{ lang: string }>;
}) {
  const { bookId, chapterId } = await params;
  const { lang = "en" } = await searchParams;

  // 1. Panggil satpam brankas
  await connectDB();

  // 2. Cari chapter spesifik yang lagi mau dibaca
  const chapterData = await Chapter.findOne({ bookId, chapterId, lang }).lean();

  // 3. Ambil daftar semua chapter buat fitur "Next/Prev" di ChapterNav
  // Kita cuma butuh ngambil 'chapterId'-nya aja biar enteng
  const allChaptersData = await Chapter.find({ bookId, lang }).sort({ chapterId: 1 }).select('chapterId').lean();
  const allChapters = allChaptersData.map((ch: any) => ch.chapterId);

  // Kalau datanya nggak ada di database
  if (!chapterData) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#080808] text-gray-600 font-mono text-xs tracking-widest uppercase">
        [ ERROR 404: FRAGMENT MISSING IN VAULT ]
      </main>
    );
  }

  const backText = lang === "id" ? "[ KEMBALI KE ARSIP ]" : "[ BACK TO ARCHIVES ]";

  return (
    <main className="min-h-screen bg-[#080808] text-gray-400 selection:bg-gray-800 selection:text-white pb-32">
      <nav className="max-w-2xl mx-auto pt-12 px-6 flex justify-between items-center">
        <Link 
          href={`/?lang=${lang}`} 
          className="text-[10px] font-mono text-gray-600 hover:text-gray-300 tracking-[0.3em] transition-colors"
        >
          {backText}
        </Link>
      </nav>

      <article className="max-w-2xl mx-auto mt-20 px-6">
        <header className="mb-16 border-b border-gray-900 pb-10">
          <div className="flex justify-between items-end mb-8">
            <ChapterNav 
              bookId={bookId} 
              currentId={chapterId} 
              allChapters={allChapters} 
              lang={lang} 
            />
            
            <div className="text-right">
              <p className="text-[9px] font-mono text-gray-700 tracking-widest uppercase mb-1">DATA INTEGRITY:</p>
              {/* @ts-ignore karena chapterData dari lean() kadang minta type definition */}
              <p className="text-[10px] font-mono text-gray-500 tracking-widest uppercase">{chapterData.status}</p>
            </div>
          </div>

          <p className="text-[10px] font-mono text-gray-600 tracking-widest mb-3 uppercase">FILE: {bookId}-{chapterId}</p>
          <h1 className="text-3xl md:text-5xl font-serif text-gray-100 leading-tight tracking-tight">
            {/* @ts-ignore */}
            {chapterData.title}
          </h1>
        </header>

        <div className="prose prose-invert prose-p:text-gray-400 prose-p:text-lg prose-p:leading-relaxed prose-strong:text-gray-200 prose-em:text-gray-300 max-w-none font-serif">
          {/* @ts-ignore */}
          <ReactMarkdown>{chapterData.content}</ReactMarkdown>
        </div>
      </article>
    </main>
  );
}