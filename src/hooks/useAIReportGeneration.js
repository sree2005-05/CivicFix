import { useState, useCallback } from 'react';
import { analyzeReportImage } from '../lib/aiClient';

export const useAIReportGeneration = () => {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const analyze = useCallback(async (imageUrl) => {
    setLoading(true);
    setError(null);
    try {
      const data = await analyzeReportImage(imageUrl);
      setResult(data);
      return data;
    } catch (err) {
      console.error('useAIReportGeneration failed:', err);
      setError(err.message || 'Failed to analyze image using AI.');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const resetAnalysis = useCallback(() => {
    setResult(null);
    setLoading(false);
    setError(null);
  }, []);

  return {
    analyze,
    result,
    loading,
    error,
    resetAnalysis,
  };
};
