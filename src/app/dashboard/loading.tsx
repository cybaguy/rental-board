export default function Loading() {
  return (
    <div className="min-h-screen bg-white text-gray-900 pb-24">
      <main className="max-w-[1280px] mx-auto px-6 py-12">
        <div className="flex justify-between items-center mb-10">
          <div className="h-10 w-64 bg-gray-200 rounded animate-pulse" />
          <div className="h-10 w-32 bg-gray-200 rounded animate-pulse" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-10">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-[16/10] w-full bg-gray-200 rounded-xl mb-3" />
              <div className="h-5 w-3/4 bg-gray-200 rounded mb-2" />
              <div className="h-4 w-1/2 bg-gray-200 rounded" />
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}