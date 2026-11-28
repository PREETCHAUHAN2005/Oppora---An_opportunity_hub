import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from 'lucide-react';
import '../../styles/components/Toast.css';

const ToastContext = createContext(null);

const MAX_TOASTS = 3;
const DEFAULT_DURATION = 4000;

const TOAST_ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

function ToastItem({ toast, onDismiss }) {
  const Icon = TOAST_ICONS[toast.type] || Info;
  const isAlert = toast.type === 'error' || toast.type === 'warning';

  return (
    <div
      className={`oppora-toast oppora-toast--${toast.type}`}
      role={isAlert ? 'alert' : 'status'}
      aria-live={isAlert ? 'assertive' : 'polite'}
    >
      <span className="oppora-toast__icon" aria-hidden="true">
        <Icon size={18} />
      </span>

      <div className="oppora-toast__content">
        {toast.title && (
          <p className="oppora-toast__title">{toast.title}</p>
        )}
        {toast.message && (
          <p className="oppora-toast__message">{toast.message}</p>
        )}
      </div>

      <button
        type="button"
        className="oppora-toast__close"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());
  const counterRef = useRef(0);

  const removeToast = useCallback((id) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearToasts = useCallback(() => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current.clear();
    setToasts([]);
  }, []);

  const addToast = useCallback(
    (input, typeArg = 'info', durationArg = DEFAULT_DURATION) => {
      const options =
        typeof input === 'string'
          ? { message: input, type: typeArg, duration: durationArg }
          : {
              type: 'info',
              duration: DEFAULT_DURATION,
              ...input,
            };

      counterRef.current += 1;
      const id = options.id || `oppora-toast-${Date.now()}-${counterRef.current}`;
      const duration =
        typeof options.duration === 'number' ? options.duration : DEFAULT_DURATION;

      const nextToast = {
        id,
        title: options.title || '',
        message: options.message || '',
        type: TOAST_ICONS[options.type] ? options.type : 'info',
      };

      setToasts((prev) => {
        const updated = [...prev, nextToast];
        if (updated.length > MAX_TOASTS) {
          const evicted = updated.slice(0, updated.length - MAX_TOASTS);
          evicted.forEach((item) => {
            const existingTimer = timersRef.current.get(item.id);
            if (existingTimer) {
              window.clearTimeout(existingTimer);
              timersRef.current.delete(item.id);
            }
          });
          return updated.slice(-MAX_TOASTS);
        }
        return updated;
      });

      if (duration > 0) {
        const timer = window.setTimeout(() => {
          removeToast(id);
        }, duration);
        timersRef.current.set(id, timer);
      }

      return id;
    },
    [removeToast]
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const toastHelpers = useMemo(() => {
    const makeHelper = (type) => (messageOrOptions, extraOptions = {}) => {
      if (typeof messageOrOptions === 'string') {
        return addToast({ ...extraOptions, message: messageOrOptions, type });
      }
      return addToast({ ...messageOrOptions, type });
    };

    return {
      success: makeHelper('success'),
      error: makeHelper('error'),
      warning: makeHelper('warning'),
      info: makeHelper('info'),
    };
  }, [addToast]);

  const contextValue = useMemo(
    () => ({
      toasts,
      addToast,
      showToast: addToast,
      removeToast,
      clearToasts,
      toast: toastHelpers,
    }),
    [toasts, addToast, removeToast, clearToasts, toastHelpers]
  );

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      {typeof document !== 'undefined' &&
        createPortal(
          <div className="oppora-toast-container" aria-label="Notifications">
            {toasts.map((item) => (
              <ToastItem key={item.id} toast={item} onDismiss={removeToast} />
            ))}
          </div>,
          document.body
        )}
    </ToastContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

export default ToastProvider;
