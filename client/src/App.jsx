import URLInput from './components/URLInput';
import LoadingProgress from './components/LoadingProgress';
import BrandIdentityDisplay from './components/BrandIdentityDisplay';
import ErrorDisplay from './components/ErrorDisplay';
import useBrandExtraction from './hooks/useBrandExtraction';

function App() {
  const {
    loading,
    progress,
    error,
    result,
    extractBrand,
    reset
  } = useBrandExtraction();

  const handleSubmit = (url) => {
    extractBrand(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-slate-900">
            Brand Identity Extractor
          </h1>
          <p className="text-slate-600 mt-1">
            AI-powered brand analysis from any website URL
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        {!result && !loading && !error && (
          <div className="bg-white rounded-lg shadow-md p-8">
            <URLInput onSubmit={handleSubmit} disabled={loading} />

            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
              <FeatureCard
                title="Multi-Page Analysis"
                description="Analyzes homepage + up to 4 additional pages for comprehensive coverage"
                icon="📄"
              />
              <FeatureCard
                title="AI-Powered Insights"
                description="GPT-5.2 extracts brand voice, design patterns, and technical details"
                icon="🤖"
              />
              <FeatureCard
                title="Actionable Guidelines"
                description="Get specific dos, don'ts, and templates for on-brand content creation"
                icon="✍️"
              />
            </div>
          </div>
        )}

        {loading && <LoadingProgress progress={progress} />}

        {error && <ErrorDisplay error={error} onReset={reset} />}

        {result && (
          <BrandIdentityDisplay
            result={result}
            onReset={reset}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="mt-16 py-8 text-center text-slate-600 text-sm">
        <p>Built with React, Tailwind, Puppeteer, and OpenAI GPT-5.2</p>
        <p className="mt-1">For personal use only • Results cached for 24 hours</p>
      </footer>
    </div>
  );
}

function FeatureCard({ title, description, icon }) {
  return (
    <div className="border border-slate-200 rounded-lg p-6 hover:shadow-md transition-shadow">
      <div className="text-4xl mb-3">{icon}</div>
      <h3 className="font-semibold text-slate-900 mb-2">{title}</h3>
      <p className="text-slate-600 text-sm">{description}</p>
    </div>
  );
}

export default App;
