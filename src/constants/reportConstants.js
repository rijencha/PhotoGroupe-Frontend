export const REPORT_REASONS = [
  { value: 'SPAM',                  label: 'Spam' },
  { value: 'FAKE_PROFILE',          label: 'Fake Profile' },
  { value: 'INAPPROPRIATE_CONTENT', label: 'Inappropriate Content' },
  { value: 'HARASSMENT',            label: 'Harassment' },
  { value: 'COPYRIGHT_VIOLATION',   label: 'Copyright Violation' },
  { value: 'SCAM_FRAUD',            label: 'Scam / Fraud' },
  { value: 'OFFENSIVE_BEHAVIOR',    label: 'Offensive Behavior' },
  { value: 'OTHER',                 label: 'Other' },
];

export const REPORT_CONTEXT_TYPES = {
  PROFILE:  'PROFILE',
  PIN:      'PIN',
  COMMENT:  'COMMENT',
  BOOKING:  'BOOKING',
  WORKSHOP: 'WORKSHOP',
  EVENT:    'EVENT',   // ← new
  BID:      'BID',     // ← new
};