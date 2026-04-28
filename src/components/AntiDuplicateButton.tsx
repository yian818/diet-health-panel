import { useState, useCallback, useEffect } from 'react';
import './AntiDuplicateButton.css';

interface AntiDuplicateButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void | Promise<void>;
  debounceTime?: number;
  throttleTime?: number;
  loadingText?: string;
  disabledText?: string;
  showLoading?: boolean;
  loadingIcon?: React.ReactNode;
}

const AntiDuplicateButton: React.FC<AntiDuplicateButtonProps> = ({
  onClick,
  debounceTime = 300,
  throttleTime = 500,
  loadingText = '处理中...',
  disabledText,
  showLoading = true,
  loadingIcon,
  children,
  disabled,
  className = '',
  ...restProps
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isDisabled, setIsDisabled] = useState(false);
  const [lastClickTime, setLastClickTime] = useState(0);

  useEffect(() => {
    if (!disabled && isDisabled) {
      const timer = setTimeout(() => {
        setIsDisabled(false);
      }, debounceTime);
      return () => clearTimeout(timer);
    }
  }, [disabled, isDisabled, debounceTime]);

  const handleClick = useCallback(
    async (e: React.MouseEvent<HTMLButtonElement>) => {
      if (disabled || isLoading || isDisabled) {
        return;
      }

      const now = Date.now();
      if (now - lastClickTime < throttleTime) {
        return;
      }

      if (!onClick) {
        return;
      }

      setLastClickTime(now);
      setIsLoading(true);
      setIsDisabled(true);

      try {
        const result = onClick(e);
        if (result instanceof Promise) {
          await result;
        }
      } catch (error) {
        console.error('Button click error:', error);
        throw error;
      } finally {
        setIsLoading(false);
        setTimeout(() => {
          setIsDisabled(false);
        }, debounceTime);
      }
    },
    [
      onClick,
      disabled,
      isLoading,
      isDisabled,
      lastClickTime,
      debounceTime,
      throttleTime
    ]
  );

  const isButtonDisabled = disabled || isLoading || isDisabled;

  const getButtonClass = () => {
    const classes = ['anti-duplicate-button', className];

    if (isLoading) {
      classes.push('loading');
    }

    if (isButtonDisabled) {
      classes.push('disabled');
    }

    return classes.filter(Boolean).join(' ');
  };

  const renderContent = () => {
    if (isLoading && showLoading) {
      return (
        <span className="button-content">
          {loadingIcon || (
            <span className="button-spinner">
              <span className="spinner-dot spinner-dot-1"></span>
              <span className="spinner-dot spinner-dot-2"></span>
              <span className="spinner-dot spinner-dot-3"></span>
            </span>
          )}
          <span className="loading-text">{loadingText}</span>
        </span>
      );
    }

    if (isButtonDisabled && disabledText) {
      return disabledText;
    }

    return children;
  };

  return (
    <button
      type="button"
      className={getButtonClass()}
      onClick={handleClick}
      disabled={isButtonDisabled}
      aria-disabled={isButtonDisabled}
      {...restProps}
    >
      {renderContent()}
    </button>
  );
};

export default AntiDuplicateButton;
