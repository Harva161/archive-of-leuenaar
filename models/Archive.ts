import mongoose from "mongoose";

const BookSchema = new mongoose.Schema({
  bookId: { type: String, required: true },
  title: { type: String, required: true },
  synopsis: String,
  status: { type: String, default: "ONGOING" },
  lang: { type: String, default: "id" }
});

// Aturan: Kombinasi bookId + lang tidak boleh kembar
BookSchema.index({ bookId: 1, lang: 1 }, { unique: true });

const ChapterSchema = new mongoose.Schema({
  bookId: { type: String, required: true },
  chapterId: { type: String, required: true },
  title: { type: String, required: true },
  content: { type: String, required: true },
  status: { type: String, default: "ONGOING" },
  lang: { type: String, default: "id" }
});

// Aturan: Kombinasi bookId + chapterId + lang tidak boleh kembar
ChapterSchema.index({ bookId: 1, chapterId: 1, lang: 1 }, { unique: true });

export const Book = mongoose.models.Book || mongoose.model("Book", BookSchema);
export const Chapter = mongoose.models.Chapter || mongoose.model("Chapter", ChapterSchema);