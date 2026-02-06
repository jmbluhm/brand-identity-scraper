import { useState } from 'react';

export default function useBrandExtraction() {
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState({
    phase: '',
    message: '',
    percentage: 0
  });
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const updateProgress = (phase, message, percentage) => {
    setProgress({ phase, message, percentage });
  };

  const extractBrand = async (url) => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      updateProgress('validating', 'Validating URL...', 5);

      await new Promise(resolve => setTimeout(resolve, 300));

      updateProgress('scraping', 'Scraping website pages...', 15);

      const response = await fetch('/api/extract-brand', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url }),
      });

      updateProgress('scraping', 'Extracting visual and content data...', 35);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || errorData.message || 'Extraction failed');
      }

      updateProgress('analyzing', 'Analyzing brand identity with AI...', 60);

      const data = await response.json();

      updateProgress('formatting', 'Generating markdown document...', 90);

      await new Promise(resolve => setTimeout(resolve, 300));

      updateProgress('complete', 'Brand identity extracted!', 100);

      setTimeout(() => {
        setResult(data);
        setLoading(false);
      }, 500);

    } catch (err) {
      console.error('Extraction error:', err);
      setError(err.message || 'An unexpected error occurred');
      setLoading(false);
      setProgress({ phase: '', message: '', percentage: 0 });
    }
  };

  const reset = () => {
    setLoading(false);
    setProgress({ phase: '', message: '', percentage: 0 });
    setError(null);
    setResult(null);
  };

  return {
    loading,
    progress,
    error,
    result,
    extractBrand,
    reset
  };
}
