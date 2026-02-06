export default function VoiceAnalysis({ brandVoice, examples, guidelines }) {
  return (
    <div className="space-y-8">
      {/* Summary */}
      <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-lg">
        <p className="text-slate-800">{brandVoice.summary}</p>
      </div>

      {/* Tone */}
      <div>
        <h3 className="text-lg font-semibold text-slate-900 mb-3">Tone</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <span className="text-slate-600">Primary:</span>
            <p className="font-medium">{brandVoice.tone.primary}</p>
          </div>
          <div>
            <span className="text-slate-600">Secondary:</span>
            <p className="font-medium">{brandVoice.tone.secondary}</p>
          </div>
          <div>
            <span className="text-slate-600">Consistency:</span>
            <p className="font-medium">{brandVoice.tone.consistency}</p>
          </div>
        </div>
      </div>

      {/* Characteristics */}
      <div>
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Key Characteristics</h3>
        <div className="space-y-4">
          {brandVoice.characteristics?.map((char, index) => (
            <div key={index} className="p-4 border border-slate-200 rounded-lg">
              <h4 className="font-semibold text-slate-900 mb-2">{char.trait}</h4>
              <p className="text-sm text-slate-600 mb-2">{char.manifestation}</p>
              <div className="text-xs text-slate-500 italic">
                Evidence: {char.evidence?.join(', ')}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Formality */}
      <div>
        <h3 className="text-lg font-semibold text-slate-900 mb-3">Formality Level</h3>
        <div className="p-4 bg-slate-50 rounded-lg">
          <div className="flex items-center gap-4 mb-3">
            <span className="text-2xl font-bold text-indigo-600">
              {brandVoice.formality.level}/5
            </span>
            <span className="text-sm text-slate-600">{brandVoice.formality.scale}</span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2 mb-3">
            <div
              className="bg-indigo-600 h-2 rounded-full"
              style={{ width: `${(brandVoice.formality.level / 5) * 100}%` }}
            ></div>
          </div>
          <p className="text-sm text-slate-600">{brandVoice.formality.reasoning}</p>
        </div>
      </div>

      {/* Voice Examples */}
      {examples?.exemplary?.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Exemplary Examples</h3>
          <div className="space-y-4">
            {examples.exemplary.map((ex, index) => (
              <div key={index} className="p-4 bg-slate-50 rounded-lg border-l-4 border-indigo-600">
                <blockquote className="text-slate-700 mb-2 italic">"{ex.text}"</blockquote>
                <div className="text-xs text-slate-500">
                  <span className="font-medium">Source:</span> {ex.page}
                </div>
                <p className="text-sm text-slate-600 mt-2">{ex.why}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Transformations */}
      {examples?.transformations?.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Before & After Examples</h3>
          <div className="space-y-4">
            {examples.transformations.map((t, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="text-xs font-semibold text-red-700 mb-2">OFF-BRAND</div>
                  <p className="text-sm text-slate-700">{t.offBrand}</p>
                </div>
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="text-xs font-semibold text-green-700 mb-2">ON-BRAND</div>
                  <p className="text-sm text-slate-700">{t.onBrand}</p>
                </div>
                <div className="md:col-span-2">
                  <p className="text-xs text-slate-600 italic">{t.explanation}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Guidelines */}
      {guidelines && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <h4 className="font-semibold text-green-900 mb-2">Do:</h4>
            <ul className="text-sm text-green-800 space-y-1 list-disc list-inside">
              {guidelines.dos?.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <h4 className="font-semibold text-red-900 mb-2">Don't:</h4>
            <ul className="text-sm text-red-800 space-y-1 list-disc list-inside">
              {guidelines.donts?.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
