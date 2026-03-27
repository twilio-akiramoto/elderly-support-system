export const ALERT_TYPES = {
  FALL: {
    label: 'Fall Detected',
    icon: '🚨',
    color: '#d32f2f'
  },
  MEDICAL: {
    label: 'Medical Emergency',
    icon: '🏥',
    color: '#f57c00'
  },
  CONFUSION: {
    label: 'Confusion/Disorientation',
    icon: '🤔',
    color: '#fbc02d'
  },
  WANDERING: {
    label: 'Wandering',
    icon: '🚶',
    color: '#1976d2'
  },
  OTHER: {
    label: 'Other Alert',
    icon: '⚠️',
    color: '#757575'
  }
};

export const SEVERITY_LEVELS = {
  LOW: { label: 'Low', color: '#4caf50' },
  MEDIUM: { label: 'Medium', color: '#ff9800' },
  HIGH: { label: 'High', color: '#f44336' },
  EMERGENCY: { label: 'Emergency', color: '#b71c1c' }
};
