export default function Loading() {
  return (
    <div className="min-h-screen bg-white">
      <section className="bg-slate-900 py-24 px-4 text-center">
        <div className="max-w-4xl mx-auto">
          <div className="h-12 w-96 bg-slate-700 rounded mx-auto mb-4 animate-pulse" />
          <div className="h-16 max-w-2xl mx-auto bg-slate-700 rounded-full animate-pulse" />
        </div>
      </section>
      <main className="max-w-7xl mx-auto px-4 md:px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-10">
          {Array.from({ length: 8 }).map((_, i) => (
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