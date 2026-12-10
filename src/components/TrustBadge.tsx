type TrustStats = {
  completed: number;
  total: number;
};

export function TrustBadge({ stats }: { stats: TrustStats }) {
  const MIN_SAMPLE = 5;

  if (stats.total < MIN_SAMPLE) {
    return (
      <span className="inline-flex items-center text-[11px] font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded-md">
        New user
      </span>
    );
  }

  const score = Math.round((stats.completed / stats.total) * 100);

  const styles =
    score >= 80
      ? "text-green-700 bg-green-50 border border-green-200"
      : score >= 50
      ? "text-yellow-700 bg-yellow-50 border border-yellow-200"
      : "text-red-700 bg-red-50 border border-red-200";

  return (
    <span
      className={`inline-flex items-center text-[11px] font-medium px-2 py-0.5 rounded-md ${styles}`}
    >
      {score}% ({stats.total})
    </span>
  );
}