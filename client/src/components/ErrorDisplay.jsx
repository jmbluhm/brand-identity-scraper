export default function ErrorDisplay({ error, onReset }) {
  return (
    <div className="bg-white rounded-lg shadow-md p-8">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-4">
          <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </div>

        <h2 className="text-2xl font-bold text-slate-900 mb-2">
          Extraction Failed
        </h2>

        <p className="text-slate-600 mb-6 max-w-md mx-auto">
          {error}
        </p>

        <button
          onClick={onReset}
          className="px-6 py-3 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors"
        >
          Try Again
        </button>
      </div>

      <div className="mt-8 p-4 bg-amber-50 border border-amber-200 rounded-lg">
        <h3 className="text-sm font-semibold text-amber-900 mb-2">Common Issues:</h3>
        <ul className="text-sm text-amber-800 space-y-1 list-disc list-inside">
          <li>The website may be blocking automated access</li>
          <li>The website may require authentication</li>
          <li>The URL may be invalid or the site may be down</li>
          <li>The website structure may be incompatible</li>
        </ul>
      </div>
    </div>
  );
}
