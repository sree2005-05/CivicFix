import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';
import { PhotoCapture } from '../components/reports/PhotoCapture';
import { ReportForm } from '../components/reports/ReportForm';
import { useReports } from '../hooks/useReports';

const STEPS = {
  PHOTO: 0,
  DETAILS: 1,
  SUCCESS: 2,
};

export const ReportIssue = () => {
  const navigate = useNavigate();
  const { submitReport } = useReports();
  const [step, setStep] = useState(STEPS.PHOTO);
  const [capturedFile, setCapturedFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedReport, setSubmittedReport] = useState(null);

  const handleCapture = (file) => {
    setCapturedFile(file);
  };

  const handleContinue = () => {
    if (!capturedFile) {
      setError('Please capture or upload a photo of the issue before continuing.');
      return;
    }
    setError('');
    setStep(STEPS.DETAILS);
  };

  const handleSubmit = async (formData) => {
    if (!capturedFile) {
      setError('Photo is required. Please go back and capture an image.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const report = await submitReport(formData, capturedFile);
      setSubmittedReport(report);
      setStep(STEPS.SUCCESS);
    } catch (err) {
      setError(err.message || 'Failed to submit the report. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const stepLabels = ['Add Photo', 'Report Details'];

  return (
    <div className="max-w-xl mx-auto px-4 py-6 flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        {step > 0 && step < STEPS.SUCCESS && (
          <button
            onClick={() => setStep((s) => s - 1)}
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
            <p className="text-xs text-slate-500 mt-0.5">Step {step + 1} of 2 — {stepLabels[step]}</p>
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
                i <= step ? 'bg-emerald-500' : 'bg-slate-800'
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

      {/* Step 1: Manual Report Form */}
      {step === STEPS.DETAILS && (
        <ReportForm
          onSubmit={handleSubmit}
          submitting={submitting}
          initialValues={{}}
        />
      )}

      {/* Step 2: Success State */}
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
              <p className="text-slate-400 mt-1">{submittedReport.category} • {submittedReport.priority} Priority</p>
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
    </div>
  );
};
