import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import { announce } from './accessibility';

const MySwal = withReactContent(Swal);

// Screen readers hear toasts only when Settings > Accessibility > Screen Reader Live Regions is on.
// Warnings and confirmations aren't announced: they're dialogs that take focus, so they're read anyway.
const spoken = (title: string, text?: string) => (text ? `${title}. ${text}` : title);

// Default configuration based on KAIZEN OS theme
const defaultOptions = {
  customClass: {
    popup: 'bg-white rounded-xl shadow-sm border border-slate-light/20',
    title: 'font-display uppercase tracking-tight text-ink text-xl',
    htmlContainer: 'font-body text-ink-3 text-sm',
    confirmButton: 'btn-primary px-6 py-2 text-sm',
    cancelButton: 'btn-secondary px-6 py-2 text-sm',
  },
  buttonsStyling: false,
};

export const toast = {
  success: (title: string, text?: string) => {
    announce(spoken(title, text));
    return MySwal.fire({
      ...defaultOptions,
      icon: 'success',
      iconColor: '#27AE60',
      title,
      text,
      timer: 3000,
      timerProgressBar: true,
      showConfirmButton: false,
    });
  },
  error: (title: string, text?: string) => {
    announce(spoken(title, text), 'assertive');
    return MySwal.fire({
      ...defaultOptions,
      icon: 'error',
      iconColor: '#C0392B',
      title,
      text,
      confirmButtonText: 'Dismiss',
    });
  },
  warning: (title: string, text?: string) => {
    return MySwal.fire({
      ...defaultOptions,
      icon: 'warning',
      iconColor: '#F39C12',
      title,
      text,
      showCancelButton: true,
      confirmButtonText: 'Proceed',
      cancelButtonText: 'Cancel',
    });
  },
  info: (title: string, text?: string) => {
    announce(spoken(title, text));
    return MySwal.fire({
      ...defaultOptions,
      icon: 'info',
      iconColor: '#2980B9',
      title,
      text,
      timer: 3000,
      timerProgressBar: true,
      showConfirmButton: false,
    });
  },
  confirm: (title: string, text?: string, confirmText = 'Yes, do it') => {
    return MySwal.fire({
      ...defaultOptions,
      icon: 'question',
      iconColor: '#2980B9',
      title,
      text,
      showCancelButton: true,
      confirmButtonText: confirmText,
      cancelButtonText: 'Cancel',
    });
  }
};
