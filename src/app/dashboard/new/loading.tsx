export default function Loading() {
    return (
      <div className="min-h-screen bg-white text-gray-900 pb-24">
        <main className="max-w-3xl mx-auto px-6 py-12">
          <div className="h-4 w-32 bg-gray-200 rounded mb-6 animate-pulse" />
          <div className="h-10 w-64 bg-gray-200 rounded mb-8 animate-pulse" />
          <div className="space-y-6">
            <div className="h-12 w-full bg-gray-200 rounded-lg animate-pulse" />
            <div className="grid grid-cols-2 gap-4">
              <div className="h-12 bg-gray-200 rounded-lg animate-pulse" />
              <div className="h-12 bg-gray-200 rounded-lg animate-pulse" />
            </div>
            <div className="h-32 w-full bg-gray-200 rounded-lg animate-pulse" />
            <div className="h-12 w-full bg-gray-200 rounded-lg animate-pulse" />
            <div className="h-64 w-full bg-gray-200 rounded-xl animate-pulse" />
          </div>
        </main>
      </div>
    );
  }