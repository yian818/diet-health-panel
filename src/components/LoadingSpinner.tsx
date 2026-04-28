import type { LoadingStateProps } from '../types';
import './LoadingSpinner.css';

interface LoadingSpinnerProps extends LoadingStateProps {
  children?: React.ReactNode;
  className?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  loadingState,
  errorMessage,
  children,
  className = ''
}) => {
  if (loadingState === 'loading') {
    return (
      <div className={`loading-container ${className}`}>
        <div className="spinner"></div>
        <p className="loading-text">加载中...</p>
      </div>
    );
  }

  if (loadingState === 'error') {
    return (
      <div className={`error-container ${className}`}>
        <div className="error-icon">⚠️</div>
        <p className="error-text">{errorMessage || '加载失败，请稍后重试'}</p>
      </div>
    );
  }

  return <>{children}</>;
};

export default LoadingSpinner;
