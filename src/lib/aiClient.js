import { supabase } from './supabaseClient';

/**
 * Invokes the 'analyze-report-image' Edge Function with an image URL.
 * Returns the structured AI analysis results.
 * 
 * @param {string} imageUrl The public URL of the uploaded image
 * @returns {Promise<object>} The parsed AI JSON response
 */
export const analyzeReportImage = async (imageUrl) => {
  const { data, error } = await supabase.functions.invoke('analyze-report-image', {
    body: { image_url: imageUrl },
  });

  if (error) {
    console.error('Error invoking analyze-report-image:', error);
    throw new Error(error.message || 'Failed to analyze report image.');
  }

  return data;
};
