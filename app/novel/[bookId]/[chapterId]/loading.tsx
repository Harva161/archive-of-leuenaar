export default function Loading() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[#080808]">
      <div className="text-gray-500 font-mono text-sm tracking-widest uppercase animate-pulse">
        [ Fetching Data... ]
      </div>
    </main>
  );
}