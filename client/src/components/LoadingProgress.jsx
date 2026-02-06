export default function LoadingProgress({ progress }) {
  const { phase, message, percentage } = progress;

  const phases = [
    { id: 'validating', label: 'Validating' },
    { id: 'scraping', label: 'Scraping' },
    { id: 'analyzing', label: 'Analyzing' },
    { id: 'formatting', label: 'Formatting' },
    { id: 'complete', label: 'Complete' }
  ];

  const currentPhaseIndex = phases.findIndex(p => p.id === phase);

  return (
    <div className="bg-white rounded-lg shadow-md p-8">
      <div className="text-center mb-8">
        <div className="inline-block animate-spin rounded-full h-16 w-16 border-b-4 border-indigo-600 mb-4"></div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">
          Extracting Brand Identity
        </h2>
        <p className="text-slate-600">{message}</p>
      </div>

      {/* Progress bar */}
      <div className="mb-8">
        <div className="flex justify-between text-sm text-slate-600 mb-2">
          <span>{percentage}% complete</span>
          <span>{phase === 'complete' ? 'Done!' : 'Processing...'}</span>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
          <div
            className="bg-indigo-600 h-3 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${percentage}%` }}
          ></div>
        </div>
      </div>

      {/* Phase indicators */}
      <div className="flex justify-between items-center">
        {phases.map((p, index) => (
          <div key={p.id} className="flex flex-col items-center">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 transition-colors ${
                index <= currentPhaseIndex
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-200 text-slate-400'
              }`}
            >
              {index < currentPhaseIndex ? (
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              ) : (
                <span className="text-sm font-medium">{index + 1}</span>
              )}
            </div>
            <span
              className={`text-xs ${
                index <= currentPhaseIndex
                  ? 'text-slate-900 font-medium'
                  : 'text-slate-400'
              }`}
            >
              {p.label}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-800">
          <strong>What's happening:</strong> We're analyzing multiple pages, extracting colors, typography, content samples, and using AI to generate comprehensive brand guidelines.
        </p>
      </div>
    </div>
  );
}
