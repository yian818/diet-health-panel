import type { LoadingStateProps } from '../types';
import './LoadingSpinner.css';

interface LoadingSpinnerProps extends LoadingStateProps {
  children?: React.ReactNode;
  className?: string;
  onRetry?: () => void;
  emptyMessage?: string;
  showEmpty?: boolean;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  loadingState,
  errorMessage,
  children,
  className = '',
  onRetry,
  emptyMessage = '暂无数据',
  showEmpty = false
}) => {
  if (loadingState === 'loading') {
    return (
      <div className={`loading-container ${className}`}>
        <div className="spinner">
          <div className="spinner-circle spinner-circle-1"></div>
          <div className="spinner-circle spinner-circle-2"></div>
          <div className="spinner-circle spinner-circle-3"></div>
        </div>
        <p className="loading-text">加载中...</p>
      </div>
    );
  }

  if (loadingState === 'error') {
    return (
      <div className={`error-container ${className}`}>
        <div className="error-icon">
          <svg
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
        </div>
        <p className="error-text">{errorMessage || '加载失败，请稍后重试'}</p>
        {onRetry && (
          <button className="retry-button" onClick={onRetry}>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ marginRight: '6px' }}
            >
              <path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2" />
            </svg>
            重试
          </button>
        )}
      </div>
    );
  }

  if (showEmpty && loadingState === 'success') {
    const hasChildren = React.Children.count(children) > 0;
    if (!hasChildren) {
      return (
        <div className={`empty-container ${className}`}>
          <div className="empty-icon">📭</div>
          <p className="empty-text">{emptyMessage}</p>
        </div>
      );
    }
  }

  return <>{children}</>;
};

export default LoadingSpinner;
