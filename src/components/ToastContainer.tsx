import { useToast } from '../contexts/ToastContext';
import './ToastContainer.css';

interface ToastContainerProps {
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-center' | 'bottom-center';
}

const ToastContainer: React.FC<ToastContainerProps> = ({ position = 'top-right' }) => {
  const { toasts, removeToast } = useToast();

  const getPositionClasses = (): string => {
    switch (position) {
      case 'top-left':
        return 'toast-container--top-left';
      case 'bottom-right':
        return 'toast-container--bottom-right';
      case 'bottom-left':
        return 'toast-container--bottom-left';
      case 'top-center':
        return 'toast-container--top-center';
      case 'bottom-center':
        return 'toast-container--bottom-center';
      default:
        return 'toast-container--top-right';
    }
  };

  const getIcon = (type: string): string => {
    switch (type) {
      case 'success':
        return '✓';
      case 'error':
        return '✕';
      case 'warning':
        return '⚠';
      case 'info':
        return 'ℹ';
      default:
        return 'ℹ';
    }
  };

  const getTypeClass = (type: string): string => {
    switch (type) {
      case 'success':
        return 'toast--success';
      case 'error':
        return 'toast--error';
      case 'warning':
        return 'toast--warning';
      case 'info':
        return 'toast--info';
      default:
        return 'toast--info';
    }
  };

  return (
    <div className={`toast-container ${getPositionClasses()}`}>
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast ${getTypeClass(toast.type)}`}
          style={{
            animation: 'slideIn 0.3s ease-out'
          }}
        >
          <div className="toast-icon">{getIcon(toast.type)}</div>
          <div className="toast-content">
            <p className="toast-message">{toast.message}</p>
          </div>
          <button
            className="toast-close"
            onClick={() => removeToast(toast.id)}
            aria-label="关闭通知"
          >
            ✕
          </button>
          <div className="toast-progress" />
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;
