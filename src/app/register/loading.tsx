export default function Loading() {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4 sm:p-6 py-12">
        <div className="w-full max-w-[480px] bg-white rounded-2xl shadow-xl p-8 sm:p-10 animate-pulse">
          <div className="h-8 w-32 bg-gray-200 rounded mb-6" />
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-12 w-full bg-gray-200 rounded-lg" />
            ))}
            <div className="h-12 w-full bg-gray-200 rounded-lg mt-4" />
          </div>
        </div>
      </div>
    );
  }