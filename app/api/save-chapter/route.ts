import { NextResponse } from 'next/server';
import connectDB from '../../../lib/mongodb';
import { Book, Chapter } from '../../../models/Archive';

export async function POST(request: Request) {
  try {
    await connectDB();
    
    const body = await request.json();
    const { bookId, chapterId, lang, title, status, content, synopsis, isBookOnly } = body;

    // SKENARIO 1: SIMPAN DATA BUKU
    if (isBookOnly) {
      // Filter Cerdas: Hanya update kolom yang ADA ISINYA (nggak kosong)
      const updateData: any = {};
      if (title) updateData.title = title;
      if (synopsis) updateData.synopsis = synopsis;
      if (status) updateData.status = status;

      await Book.findOneAndUpdate(
        { bookId, lang },
        { $set: updateData },
        { upsert: true, new: true }
      );
      return NextResponse.json({ message: 'BOOK METADATA SECURED IN VAULT' });
    }

    // SKENARIO 2: SIMPAN ISI CHAPTER
    const chapterUpdateData: any = {};
    if (title) chapterUpdateData.title = title;
    if (content) chapterUpdateData.content = content;
    if (status) chapterUpdateData.status = status;

    await Chapter.findOneAndUpdate(
      { bookId, chapterId, lang },
      { $set: chapterUpdateData },
      { upsert: true, new: true }
    );
    
    return NextResponse.json({ message: 'MEMORY FRAGMENT ENCODED TO VAULT' });
  } catch (error: any) {
    console.error("DATABASE SAVE ERROR:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}