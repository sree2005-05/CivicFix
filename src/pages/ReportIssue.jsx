import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, AlertCircle, ArrowLeft, Sparkles, Heart, MapPin, AlertTriangle } from 'lucide-react';
import { PhotoCapture } from '../components/reports/PhotoCapture';
import { ReportForm } from '../components/reports/ReportForm';
import { AIProcessingState } from '../components/reports/AIProcessingState';
import { ConfidenceBadge } from '../components/reports/ConfidenceBadge';
import { useReports } from '../hooks/useReports';
import { useAIReportGeneration } from '../hooks/useAIReportGeneration';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabaseClient';

const STEPS = {
  PHOTO: 0,
  ANALYZING: 1,
  DETAILS: 2,
  SUCCESS: 3,
};

const formatDistance = (deg) => {
  const km = deg * 111;
  if (km < 1) {
    return `${Math.round(km * 1000)}m away`;
  }
  return `${km.toFixed(1)}km away`;
};

export const ReportIssue = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { uploadReportImage, submitReport } = useReports();
  const { analyze, resetAnalysis } = useAIReportGeneration();
  
  const [step, setStep] = useState(STEPS.PHOTO);
  const [capturedFile, setCapturedFile] = useState(null);
  const [uploadedUrl, setUploadedUrl] = useState('');
  const [aiAnalysisResult, setAiAnalysisResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedReport, setSubmittedReport] = useState(null);

  // Duplicate nudge states
  const [showNudge, setShowNudge] = useState(false);
  const [similarReports, setSimilarReports] = useState([]);
  const [pendingFormData, setPendingFormData] = useState(null);

  const handleCapture = (file) => {
    setCapturedFile(file);
    setError('');
  };

  const handleContinue = async () => {
    if (!capturedFile) {
      setError('Please capture or upload a photo of the issue before continuing.');
      return;
    }
    setError('');
    setStep(STEPS.ANALYZING);

    try {
      // 1. Upload photo to get public URL
      const publicUrl = await uploadReportImage(capturedFile);
      setUploadedUrl(publicUrl);

      // 2. Query AI Model
      try {
        const aiData = await analyze(publicUrl);
        setAiAnalysisResult(aiData);
      } catch (aiErr) {
        console.warn('AI analysis failed. Falling back to manual details entry:', aiErr);
        setAiAnalysisResult(null);
        setError(`AI analysis could not be completed: ${aiErr.message || 'Please enter the report details manually.'}`);
      }

      setStep(STEPS.DETAILS);
    } catch (uploadErr) {
      console.error('Image upload failed:', uploadErr);
      setError(uploadErr.message || 'Failed to upload photo. Please try again.');
      setStep(STEPS.PHOTO);
    }
  };

  const handleSubmit = async (formData) => {
    if (!uploadedUrl) {
      setError('Photo upload is missing. Please go back and capture an image.');
      return;
    }

    // Duplicate check check: only check if coordinates are provided and nudge is not active
    if (formData.latitude && formData.longitude && !pendingFormData) {
      setSubmitting(true);
      setError('');
      try {
        const { data, error: qErr } = await supabase
          .from('reports')
          .select('*, profiles!reports_user_id_fkey(name), supports(count)')
          .eq('category', formData.category)
          .neq('status', 'Resolved');

        if (qErr) throw qErr;

        const getDistance = (lat1, lon1, lat2, lon2) => {
          const dLat = parseFloat(lat2) - parseFloat(lat1);
          const dLon = parseFloat(lon2) - parseFloat(lon1);
          return Math.sqrt(dLat * dLat + dLon * dLon);
        };

        const threshold = 0.05; // ~5km
        const matches = (data || [])
          .map((r) => ({
            ...r,
            distance: getDistance(formData.latitude, formData.longitude, r.latitude, r.longitude),
            support_count: r.supports?.[0]?.count ?? 0,
          }))
          .filter((r) => r.distance <= threshold)
          .sort((a, b) => a.distance - b.distance)
          .slice(0, 3);

        if (matches.length > 0) {
          setSimilarReports(matches);
          setPendingFormData(formData);
          setShowNudge(true);
          setSubmitting(false);
          return;
        }
      } catch (err) {
        console.warn('Duplicate checking error:', err.message);
      } finally {
        setSubmitting(false);
      }
    }

    await executeSubmit(formData);
  };

  const executeSubmit = async (formData) => {
    setSubmitting(true);
    setError('');
    try {
      const confidence = aiAnalysisResult ? aiAnalysisResult.confidence : null;
      const department = aiAnalysisResult ? aiAnalysisResult.department : null;

      const report = await submitReport(formData, uploadedUrl, confidence, department);
      setSubmittedReport(report);
      setStep(STEPS.SUCCESS);
      setShowNudge(false);
      setPendingFormData(null);
    } catch (err) {
      setError(err.message || 'Failed to submit the report. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSupportDuplicate = async (reportId) => {
    if (!user) return;
    setSubmitting(true);
    try {
      // Upsert support (ignore if already supported due to composite primary key constraint)
      await supabase
        .from('supports')
        .insert({ report_id: reportId, user_id: user.id });
      
      navigate(`/report/${reportId}`);
    } catch (err) {
      console.error('Error supporting duplicate issue:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const stepLabels = ['Add Photo', 'Report Details'];
  
  const getVisualStep = () => {
    if (step === STEPS.PHOTO) return 0;
    if (step === STEPS.ANALYZING || step === STEPS.DETAILS) return 1;
    return 2;
  };

  return (
    <div className="resident-experience max-w-xl mx-auto px-4 pt-28 py-10 flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        {step > 0 && step < STEPS.SUCCESS && (
          <button
            onClick={() => {
              if (step === STEPS.DETAILS) {
                // If moving back to photo capture, clear generated state
                setUploadedUrl('');
                setAiAnalysisResult(null);
                resetAnalysis();
                setStep(STEPS.PHOTO);
              } else {
                setStep((s) => s - 1);
              }
            }}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-600 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
        )}
        <div>
          <h1 className="text-xl font-bold text-slate-100">
            {step === STEPS.SUCCESS ? 'Report Submitted!' : 'Report an Issue'}
          </h1>
          {step < STEPS.SUCCESS && (
            <p className="text-xs text-slate-500 mt-0.5">
              Step {getVisualStep() + 1} of 2 — {stepLabels[getVisualStep()]}
            </p>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      {step < STEPS.SUCCESS && (
        <div className="flex gap-2">
          {stepLabels.map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-all duration-500 ${
                i <= getVisualStep() ? 'bg-emerald-500' : 'bg-slate-800'
              }`}
            />
          ))}
        </div>
      )}

      {/* Error Banner */}
      {error && (
        <div className="flex items-start gap-3 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          {error}
        </div>
      )}

      {/* Step 0: Photo Capture */}
      {step === STEPS.PHOTO && (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <p className="text-sm text-slate-400 leading-relaxed">
              Capture a clear photo of the civic issue — a good photo helps authorities identify and resolve the problem faster.
            </p>
          </div>
          <PhotoCapture onCapture={handleCapture} />
          <button
            onClick={handleContinue}
            disabled={!capturedFile}
            className="w-full py-3.5 rounded-xl font-semibold text-sm transition-all duration-300 bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-950/20 hover:from-emerald-400 hover:to-teal-500 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Continue to Details →
          </button>
        </div>
      )}

      {/* Step 1: AI Processing / Analyzing State */}
      {step === STEPS.ANALYZING && <AIProcessingState />}

      {/* Step 2: Form Details (AI Pre-filled & Editable) */}
      {step === STEPS.DETAILS && (
        <div className="flex flex-col gap-5">
          {aiAnalysisResult ? (
            <ConfidenceBadge confidence={aiAnalysisResult.confidence} />
          ) : (
            <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs">
              <Sparkles className="w-4 h-4 flex-shrink-0 mt-0.5 animate-pulse" />
              <div>
                <span className="font-semibold block mb-0.5">Manual Entry Fallback</span>
                We couldn&apos;t auto-analyze this photo — please fill in the details manually.
              </div>
            </div>
          )}

          <ReportForm
            onSubmit={handleSubmit}
            submitting={submitting}
            initialValues={
              aiAnalysisResult
                ? {
                    title: aiAnalysisResult.title,
                    description: aiAnalysisResult.description,
                    category: aiAnalysisResult.category,
                    priority: aiAnalysisResult.priority,
                  }
                : {}
            }
          />
        </div>
      )}

      {/* Step 3: Success State */}
      {step === STEPS.SUCCESS && (
        <div className="flex flex-col items-center text-center gap-6 py-8">
          <div className="w-20 h-20 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10 text-emerald-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-100 mb-2">Report Submitted!</h2>
            <p className="text-slate-400 text-sm leading-relaxed max-w-xs mx-auto">
              Your civic report has been received. Authorities will review it soon. You can track it in My Reports.
            </p>
          </div>

          {submittedReport && (
            <div className="w-full glass-card rounded-2xl p-4 text-left text-sm">
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Report Details</p>
              <p className="text-slate-200 font-semibold">{submittedReport.title}</p>
              <p className="text-slate-400 mt-1">
                {submittedReport.category} • {submittedReport.priority} Priority
              </p>
              {submittedReport.department && (
                <p className="text-xs text-slate-500 mt-2 border-t border-slate-800 pt-2">
                  Assigned: <span className="text-slate-300 font-medium">{submittedReport.department}</span>
                </p>
              )}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 w-full">
            <button
              onClick={() => navigate('/my-reports')}
              className="flex-1 py-3 rounded-xl font-semibold text-sm bg-gradient-to-r from-emerald-500 to-teal-600 text-white transition-all hover:from-emerald-400 hover:to-teal-500"
            >
              View My Reports
            </button>
            <button
              onClick={() => {
                setStep(STEPS.PHOTO);
                setCapturedFile(null);
                setUploadedUrl('');
                setAiAnalysisResult(null);
                resetAnalysis();
                setSubmittedReport(null);
                setError('');
              }}
              className="flex-1 py-3 rounded-xl font-semibold text-sm bg-slate-900 border border-slate-800 text-slate-300 hover:border-slate-600 hover:text-slate-100 transition-all"
            >
              Report Another Issue
            </button>
          </div>
        </div>
      )}

      {/* Duplicate Nudge Modal */}
      {showNudge && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl flex flex-col gap-5 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
            <div className="flex flex-col items-center text-center gap-2">
              <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shadow-inner">
                <AlertTriangle className="w-6 h-6 animate-pulse" />
              </div>
              <h3 className="text-base font-bold text-slate-100 mt-2">Is this a duplicate issue?</h3>
              <p className="text-xs text-slate-500 max-w-sm">
                We found similar open reports matching your category nearby. You can support them to help authorities prioritize!
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {similarReports.map((r) => (
                <div key={r.id} className="flex gap-3.5 p-3 rounded-2xl bg-slate-950/40 border border-slate-850 hover:border-slate-700 transition-colors">
                  {r.image_url && (
                    <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-slate-800 border border-slate-850">
                      <img src={r.image_url} alt={r.title} className="w-full h-full object-cover animate-fade-in" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                    <div>
                      <h4 className="text-xs font-bold text-slate-200 truncate">{r.title}</h4>
                      <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">{r.description}</p>
                    </div>
                    <div className="flex items-center gap-3 text-[10px] text-slate-400 mt-1">
                      <span className="flex items-center gap-1.5 font-medium text-emerald-450">
                        <MapPin className="w-3 h-3 text-emerald-450" />
                        {formatDistance(r.distance)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Heart className="w-3 h-3 text-rose-500 fill-rose-500/10" />
                        {r.support_count} supports
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col justify-center flex-shrink-0">
                    <button
                      onClick={() => handleSupportDuplicate(r.id)}
                      className="px-2.5 py-1.5 rounded-lg text-[10px] font-bold bg-emerald-500/10 text-emerald-450 border border-emerald-500/20 hover:bg-emerald-500/20 hover:text-emerald-405 transition-all shadow-sm"
                    >
                      Support & View
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-3 border-t border-slate-850 pt-4 flex-col sm:flex-row">
              <button
                onClick={() => {
                  setShowNudge(false);
                  setPendingFormData(null);
                }}
                className="flex-1 py-2.5 rounded-xl font-semibold text-xs bg-slate-850 border border-slate-800 text-slate-450 hover:text-slate-250 transition-all text-center"
              >
                Go Back & Edit
              </button>
              <button
                onClick={() => executeSubmit(pendingFormData)}
                className="flex-1 py-2.5 rounded-xl font-semibold text-xs bg-gradient-to-r from-emerald-500 to-teal-600 text-white hover:from-emerald-450 hover:to-teal-550 transition-all text-center shadow-lg shadow-emerald-950/20"
              >
                File New Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

