import { NextResponse } from 'next/server';
import connectDB from '../../../lib/mongodb';
import { Book, Chapter } from '../../../models/Archive';

export async function DELETE(request: Request) {
  try {
    // 1. Buka pintu brankas database lu
    await connectDB();
    
    const { bookId, chapterId, lang, deleteAll } = await request.json();

    if (!bookId) {
      return NextResponse.json({ message: 'BOOK ID IS MISSING' }, { status: 400 });
    }

    // 2. SKENARIO: PURGE ENTIRE BOOK
    if (deleteAll) {
      // Hapus data buku dan semua chapter yang punya bookId tersebut
      await Book.deleteMany({ bookId, lang });
      await Chapter.deleteMany({ bookId, lang });
      
      return NextResponse.json({ message: `ENTIRE BOOK [${bookId}] PURGED FROM VAULT` });
    }

    // 3. SKENARIO: HAPUS SATU CHAPTER AJA
    if (!chapterId) {
      return NextResponse.json({ message: 'CHAPTER ID IS REQUIRED FOR THIS ACTION' }, { status: 400 });
    }

    const result = await Chapter.findOneAndDelete({ bookId, chapterId, lang });
    
    if (result) {
      return NextResponse.json({ message: `CHAPTER [${chapterId}] ERASED FROM VAULT` });
    }
    
    return NextResponse.json({ message: 'CHAPTER NOT FOUND IN VAULT' }, { status: 404 });
  } catch (error: any) {
    console.error("DATABASE DELETE ERROR:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}