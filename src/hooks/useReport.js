// hooks/useReport.js
import { useState, useCallback } from 'react';
import { createReport } from '../services/reportService';
import { REPORT_REASONS, REPORT_CONTEXT_TYPES } from '../constants/reportConstants';

export function useReport() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const submitReport = useCallback(async (reportedUserId, { reason, message, contextType, contextId }) => {
    setError('');
    setSuccess(false);

    if (!reason) {
      setError('Please select a reason.');
      return false;
    }
    if (reason === 'OTHER' && !message?.trim()) {
      setError('Please describe the issue.');
      return false;
    }

    setSubmitting(true);
    try {
      await createReport(reportedUserId, {
        reason,
        message: message?.trim() || null,
        contextType,
        contextId,
      });
      setSuccess(true);
      return true;
    } catch (err) {
      setError(err?.message || 'Failed to submit report. Please try again.');
      return false;
    } finally {
      setSubmitting(false);
    }
  }, []);

  const reset = useCallback(() => {
    setError('');
    setSuccess(false);
  }, []);

  return {
    submitReport,
    submitting,
    error,
    success,
    reset,
    reasons: REPORT_REASONS,
    contextTypes: REPORT_CONTEXT_TYPES,
  };
}