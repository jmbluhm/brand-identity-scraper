export default function TechnicalPatterns({ patterns }) {
  return (
    <div className="space-y-8">
      {/* CSS Architecture */}
      <div>
        <h3 className="text-lg font-semibold text-slate-900 mb-4">CSS Architecture</h3>
        <div className="p-4 bg-slate-50 rounded-lg space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Methodology:</span>
            <span className="font-medium">{patterns.cssArchitecture.methodology}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Confidence:</span>
            <span className="font-medium">{patterns.cssArchitecture.confidence}</span>
          </div>
          {patterns.cssArchitecture.evidence?.length > 0 && (
            <div className="text-sm">
              <span className="text-slate-600">Evidence:</span>
              <div className="mt-1 flex flex-wrap gap-2">
                {patterns.cssArchitecture.evidence.slice(0, 10).map((cls, i) => (
                  <code key={i} className="px-2 py-1 bg-white rounded text-xs">{cls}</code>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Framework */}
      <div>
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Framework Detection</h3>
        <div className="p-4 bg-slate-50 rounded-lg space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Detected:</span>
            <span className="font-medium">{patterns.framework.detected}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Confidence:</span>
            <span className="font-medium">{patterns.framework.confidence}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Customization:</span>
            <span className="font-medium">{patterns.framework.customization}</span>
          </div>
        </div>
      </div>

      {/* Naming Conventions */}
      <div>
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Naming Conventions</h3>
        <div className="p-4 bg-slate-50 rounded-lg space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Pattern:</span>
            <span className="font-medium">{patterns.namingConventions.pattern}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Consistency:</span>
            <span className="font-medium">{patterns.namingConventions.consistency}</span>
          </div>
          {patterns.namingConventions.examples?.length > 0 && (
            <div className="text-sm">
              <span className="text-slate-600 block mb-2">Examples:</span>
              <div className="flex flex-wrap gap-2">
                {patterns.namingConventions.examples.slice(0, 15).map((ex, i) => (
                  <code key={i} className="px-2 py-1 bg-white rounded text-xs">{ex}</code>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Accessibility */}
      <div>
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Accessibility</h3>
        <div className="p-4 border-l-4 border-indigo-600 bg-slate-50 rounded-lg">
          <div className="mb-3">
            <span className="text-sm text-slate-600">Level:</span>
            <span className="ml-2 font-medium text-lg">{patterns.accessibility.level}</span>
          </div>
          {patterns.accessibility.strengths?.length > 0 && (
            <div className="mb-3">
              <span className="text-sm font-medium text-green-700">Strengths:</span>
              <ul className="mt-1 text-sm text-slate-700 list-disc list-inside">
                {patterns.accessibility.strengths.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          )}
          {patterns.accessibility.weaknesses?.length > 0 && (
            <div>
              <span className="text-sm font-medium text-amber-700">Areas for Improvement:</span>
              <ul className="mt-1 text-sm text-slate-700 list-disc list-inside">
                {patterns.accessibility.weaknesses.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Responsiveness */}
      <div>
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Responsiveness</h3>
        <div className="p-4 bg-slate-50 rounded-lg space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Approach:</span>
            <span className="font-medium">{patterns.responsiveness.approach}</span>
          </div>
          {patterns.responsiveness.breakpoints?.length > 0 && (
            <div className="text-sm">
              <span className="text-slate-600 block mb-2">Breakpoints:</span>
              <div className="flex flex-wrap gap-2">
                {patterns.responsiveness.breakpoints.map((bp, i) => (
                  <span key={i} className="px-2 py-1 bg-white rounded text-xs font-mono">{bp}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
