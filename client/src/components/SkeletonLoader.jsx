export function SkeletonCard() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow animate-pulse">
      <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-lg mb-4" />
      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2" />
      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-full mb-1" />
      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-5/6" />
    </div>
  )
}

export function SkeletonText({ lines = 3 }) {
  return (
    <div className="animate-pulse space-y-2">
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className={`h-3 bg-gray-200 dark:bg-gray-700 rounded ${i === lines - 1 ? 'w-4/6' : 'w-full'}`} />
      ))}
    </div>
  )
}

export function SkeletonImage() {
  return (
    <div className="w-full h-48 bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse" />
  )
}

export function SkeletonRow() {
  return (
    <div className="flex items-center gap-4 animate-pulse py-3 border-b border-gray-100 dark:border-gray-700">
      <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded" />
      <div className="flex-1 h-4 bg-gray-200 dark:bg-gray-700 rounded" />
      <div className="w-24 h-4 bg-gray-200 dark:bg-gray-700 rounded" />
      <div className="w-16 h-6 bg-gray-200 dark:bg-gray-700 rounded" />
    </div>
  )
}
