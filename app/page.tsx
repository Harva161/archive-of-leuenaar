import Link from "next/link";
import connectDB from "../lib/mongodb";
import { Book } from "../models/Archive";
import ExpandableSynopsis from "../components/ExpandableSynopsis"; // Import komponen baru kita

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ lang: string }>;
}) {
  const { lang = "en" } = await searchParams;

  // 1. Panggil satpam buat buka brankas
  await connectDB();

  // 2. Ambil data buku dari MongoDB sesuai bahasa
  // .lean() dipakai biar datanya jadi objek JavaScript murni (wajib buat Next.js)
  const booksData = await Book.find({ lang }).sort({ bookId: 1 }).lean();

  // 3. Rapikan datanya buat ditampilin
  const books = booksData.map((book: any) => ({
    id: book.bookId,
    title: book.title,
    synopsis: book.synopsis,
    status: book.status,
  }));

  return (
    <main className="min-h-screen bg-[#080808] text-gray-400 font-serif selection:bg-gray-800 selection:text-white">
      <nav className="fixed top-0 w-full flex justify-end p-8 z-50">
        <div className="flex gap-4 text-[10px] font-mono tracking-[0.3em] uppercase">
          <Link href="/?lang=en" className={`${lang === 'en' ? 'text-white' : 'text-gray-600'} hover:text-white transition-colors`}>[ EN ]</Link>
          <Link href="/?lang=id" className={`${lang === 'id' ? 'text-white' : 'text-gray-600'} hover:text-white transition-colors`}>[ ID ]</Link>
        </div>
      </nav>

      <section className="flex flex-col items-center pt-40 px-6 pb-20">
        <div className="text-center mb-24 space-y-4">
          <h1 className="text-4xl md:text-6xl text-gray-200 tracking-[0.5em] uppercase font-light">
            Archives of Leuenaar
          </h1>
          <div className="w-12 h-[1px] bg-gray-800 mx-auto"></div>
          <p className="text-[10px] font-mono tracking-[0.4em] text-gray-600 uppercase">
            A Repository of Original Fiction
          </p>
        </div>

        <div className="w-full max-w-3xl space-y-20">
          {books.length === 0 ? (
             <p className="text-center font-mono text-gray-600 text-[10px] tracking-widest uppercase">
               [ NO ARCHIVES FOUND IN VAULT ]
             </p>
          ) : (
            books.map((book) => (
              <Link
                href={`/novel/${book.id}/01?lang=${lang}`}
                key={book.id}
                className="group relative flex flex-col md:flex-row md:items-baseline gap-4 md:gap-8 cursor-pointer transition-all duration-500"
              >
                <span className="text-[10px] font-mono text-gray-700 group-hover:text-gray-400 transition-colors">
                  [ {book.id} ]
                </span>
                <div className="flex-1 space-y-4">
                  <div className="flex justify-between items-baseline">
                    <h2 className="text-2xl md:text-3xl text-gray-300 group-hover:text-white transition-colors duration-500">
                      {book.title}
                    </h2>
                    <span className="text-[9px] font-mono tracking-widest text-gray-700 uppercase italic">
                      {book.status}
                    </span>
                  </div>
                  
                  {/* --- Fitur Truncate Sinopsis Terpasang di Sini --- */}
                  <ExpandableSynopsis text={book.synopsis} />
                  
                  <div className="w-full h-[1px] bg-gray-900 group-hover:bg-gray-800 transition-colors"></div>
                </div>
              </Link>
            ))
          )}
        </div>
      </section>
    </main>
  );
}