import { useState } from 'react';
import ColorPalette from './ColorPalette';
import TypographySection from './TypographySection';
import VoiceAnalysis from './VoiceAnalysis';
import TechnicalPatterns from './TechnicalPatterns';
import DownloadControls from './DownloadControls';

export default function BrandIdentityDisplay({ result, onReset }) {
  const { brandIdentity, markdown, usage, processingTime, fromCache } = result;
  const [activeSection, setActiveSection] = useState('overview');

  const sections = [
    { id: 'overview', label: 'Overview', icon: '📊' },
    { id: 'colors', label: 'Colors', icon: '🎨' },
    { id: 'typography', label: 'Typography', icon: '✏️' },
    { id: 'voice', label: 'Brand Voice', icon: '💬' },
    { id: 'technical', label: 'Technical', icon: '⚙️' },
  ];

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-bold">{brandIdentity.brandName}</h2>
            <p className="text-indigo-100 mt-1">{brandIdentity.domain}</p>
            <div className="flex gap-4 mt-3 text-sm">
              <span className="bg-white/20 px-3 py-1 rounded-full">
                Confidence: {brandIdentity.confidenceScore.overall}/10
              </span>
              <span className="bg-white/20 px-3 py-1 rounded-full">
                {processingTime < 1000 ? `${processingTime}ms` : `${(processingTime / 1000).toFixed(1)}s`}
              </span>
              {fromCache && (
                <span className="bg-green-400/30 px-3 py-1 rounded-full">
                  Cached
                </span>
              )}
            </div>
          </div>

          <div className="flex gap-2">
            <DownloadControls
              brandIdentity={brandIdentity}
              result={result}
              filename={`${brandIdentity.brandName.replace(/\s+/g, '-')}-identity`}
            />
            <button
              onClick={onReset}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
            >
              New Analysis
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200 overflow-x-auto">
        <nav className="flex">
          {sections.map(section => (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              className={`
                px-6 py-3 font-medium transition-colors whitespace-nowrap
                ${activeSection === section.id
                  ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }
              `}
            >
              <span className="mr-2">{section.icon}</span>
              {section.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      <div className="p-6">
        {activeSection === 'overview' && <OverviewSection brandIdentity={brandIdentity} usage={usage} />}
        {activeSection === 'colors' && <ColorPalette colorPalette={brandIdentity.colorPalette} />}
        {activeSection === 'typography' && <TypographySection typography={brandIdentity.typography} />}
        {activeSection === 'voice' && (
          <VoiceAnalysis
            brandVoice={brandIdentity.brandVoice}
            examples={brandIdentity.voiceExamples}
            guidelines={brandIdentity.writingGuidelines}
          />
        )}
        {activeSection === 'technical' && <TechnicalPatterns patterns={brandIdentity.technicalPatterns} />}
      </div>
    </div>
  );
}

function OverviewSection({ brandIdentity, usage }) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-slate-900 mb-2">Summary</h3>
        <p className="text-slate-700">{brandIdentity.brandVoice.summary}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="border border-slate-200 rounded-lg p-4">
          <h4 className="font-semibold text-slate-900 mb-3">Confidence Scores</h4>
          <div className="space-y-2">
            {Object.entries(brandIdentity.confidenceScore)
              .filter(([key]) => key !== 'overall' && key !== 'reasoning')
              .map(([key, value]) => (
                <div key={key} className="flex justify-between items-center">
                  <span className="text-slate-600 capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 bg-slate-200 rounded-full h-2">
                      <div
                        className="bg-indigo-600 h-2 rounded-full"
                        style={{ width: `${(value / 10) * 100}%` }}
                      ></div>
                    </div>
                    <span className="font-medium w-8 text-right">{value}/10</span>
                  </div>
                </div>
              ))
            }
          </div>
        </div>

        <div className="border border-slate-200 rounded-lg p-4">
          <h4 className="font-semibold text-slate-900 mb-3">Extraction Stats</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600">Pages Analyzed:</span>
              <span className="font-medium">{brandIdentity.metadata.pagesAnalyzed}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Words Analyzed:</span>
              <span className="font-medium">{brandIdentity.metadata.totalWordsAnalyzed?.toLocaleString() || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Colors Extracted:</span>
              <span className="font-medium">{brandIdentity.metadata.uniqueColorsExtracted}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Fonts Detected:</span>
              <span className="font-medium">{brandIdentity.metadata.fontsDetected}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Quality:</span>
              <span className="font-medium capitalize">{brandIdentity.metadata.extractionQuality}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">OpenAI Cost:</span>
              <span className="font-medium">${usage.estimatedCost}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
        <h4 className="font-semibold text-amber-900 mb-2">Analysis Notes</h4>
        <p className="text-amber-800 text-sm">{brandIdentity.confidenceScore.reasoning}</p>
      </div>

      {brandIdentity.metadata.limitations?.length > 0 && (
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
          <h4 className="font-semibold text-slate-900 mb-2">Limitations</h4>
          <ul className="text-sm text-slate-700 space-y-1 list-disc list-inside">
            {brandIdentity.metadata.limitations.map((limitation, i) => (
              <li key={i}>{limitation}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
