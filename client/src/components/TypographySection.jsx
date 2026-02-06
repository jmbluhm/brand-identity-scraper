export default function TypographySection({ typography }) {
  return (
    <div className="space-y-8">
      {/* Font Families */}
      <div>
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Font Families</h3>
        <div className="space-y-4">
          {Object.entries(typography.fontFamilies || {}).map(([type, font]) => {
            if (!font || !font.family) return null;

            return (
              <div key={type} className="p-4 bg-slate-50 rounded-lg">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-semibold text-slate-900 capitalize">{type} Font</h4>
                  <span className="text-xs px-2 py-1 bg-indigo-100 text-indigo-700 rounded">
                    {font.source}
                  </span>
                </div>
                <p className="font-mono text-sm text-slate-700 mb-2">{font.family}</p>
                <div className="text-sm text-slate-600 space-y-1">
                  <p>Weights: {font.weights?.join(', ') || 'N/A'}</p>
                  <p>Usage: {font.usage}</p>
                  <p>Style: {font.characteristics}</p>
                  {font.url && (
                    <a href={font.url} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline block truncate">
                      {font.url}
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Type Scale */}
      <div>
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Type Scale</h3>
        <div className="space-y-3">
          {Object.entries(typography.scale || {}).map(([level, props]) => {
            if (!props) return null;

            return (
              <div key={level} className="p-4 border border-slate-200 rounded-lg">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-semibold text-slate-900 uppercase">{level}</h4>
                  <span className="text-xs text-slate-500">{props.usage}</span>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-slate-600">Desktop:</span>
                    <p className="font-mono">{props.desktop?.px} / {props.desktop?.rem}</p>
                  </div>
                  <div>
                    <span className="text-slate-600">Mobile:</span>
                    <p className="font-mono">{props.mobile?.px} / {props.mobile?.rem}</p>
                  </div>
                  <div>
                    <span className="text-slate-600">Weight:</span>
                    <p className="font-mono">{props.fontWeight}</p>
                  </div>
                  <div>
                    <span className="text-slate-600">Line Height:</span>
                    <p className="font-mono">{props.lineHeight}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Guidelines */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <h4 className="font-semibold text-green-900 mb-2">Do:</h4>
          <ul className="text-sm text-green-800 space-y-1 list-disc list-inside">
            {typography.usageGuidelines?.dos?.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <h4 className="font-semibold text-red-900 mb-2">Don't:</h4>
          <ul className="text-sm text-red-800 space-y-1 list-disc list-inside">
            {typography.usageGuidelines?.donts?.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
