type TrustStats = {
    completed: number;
    total: number;
  };
  
  export function TrustBadge({ stats }: { stats: TrustStats }) {
    const MIN_SAMPLE = 5;
  
    if (stats.total < MIN_SAMPLE) {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-gray-500 bg-gray-50 border border-gray-200 px-2 py-1 rounded-md">
          New user
        </span>
      );
    }
  
    const score = Math.round((stats.completed / stats.total) * 100);
  
    const styles =
      score >= 80
        ? "text-green-800 bg-green-50 border-green-200"
        : score >= 50
        ? "text-yellow-800 bg-yellow-50 border-yellow-200"
        : "text-red-800 bg-red-50 border-red-200";
  
    return (
      <span
        className={`inline-flex items-center text-xs font-medium border px-2 py-1 rounded-md ${styles}`}
      >
        {score}% · {stats.total} rentals
      </span>
    );
  }