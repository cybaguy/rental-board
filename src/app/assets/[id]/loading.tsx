export default function Loading() {
  return (
    <div className="min-h-screen bg-white text-gray-900 pb-24">
      <main className="max-w-[1280px] mx-auto px-6 py-8">
        <div className="h-4 w-32 bg-gray-200 rounded mb-6 animate-pulse" />
        <div className="flex flex-col md:flex-row gap-2 mb-8 h-[300px] md:h-[500px]">
          <div className="w-full md:w-2/3 bg-gray-200 rounded-2xl animate-pulse" />
          <div className="hidden md:flex flex-col w-1/3 gap-2">
            <div className="h-1/2 bg-gray-200 rounded-2xl animate-pulse" />
            <div className="h-1/2 bg-gray-200 rounded-2xl animate-pulse" />
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-4">
            <div className="h-10 w-3/4 bg-gray-200 rounded animate-pulse" />
            <div className="h-4 w-1/2 bg-gray-200 rounded animate-pulse" />
            <div className="h-4 w-full bg-gray-200 rounded animate-pulse mt-8" />
            <div className="h-4 w-full bg-gray-200 rounded animate-pulse" />
          </div>
          <div className="lg:col-span-5">
            <div className="h-96 bg-gray-200 rounded-2xl animate-pulse" />
          </div>
        </div>
      </main>
    </div>
  );
}