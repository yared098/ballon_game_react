import React, { useEffect, useState } from 'react';

interface NotificationProps {
  message: string;
  type?: 'success' | 'error' | 'info' | 'warning' | 'bomb' | 'gift';
  duration?: number;
  onClose?: () => void;
}

export const Notification: React.FC<NotificationProps> = ({
  message,
  type = 'info',
  duration = 4000,
  onClose,
}) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      if (onClose) onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  if (!isVisible) return null;

  const typeStyles = {
    success: 'border-l-4 border-green-500 bg-green-500/10',
    error: 'border-l-4 border-red-500 bg-red-500/10',
    info: 'border-l-4 border-blue-500 bg-blue-500/10',
    warning: 'border-l-4 border-yellow-500 bg-yellow-500/10',
    bomb: 'border-l-4 border-red-600 bg-red-600/20',
    gift: 'border-l-4 border-yellow-400 bg-yellow-400/20',
  };

  const icons = {
    success: '✅',
    error: '❌',
    info: 'ℹ️',
    warning: '⚠️',
    bomb: '💣',
    gift: '🎁',
  };

  return (
    <div className={`${typeStyles[type]} glass p-4 mb-2 animate-slide-in`}>
      <div className="flex items-center gap-3">
        <span className="text-2xl">{icons[type]}</span>
        <span className="text-white flex-1">{message}</span>
        <button
          onClick={() => {
            setIsVisible(false);
            if (onClose) onClose();
          }}
          className="text-white/40 hover:text-white transition-colors"
        >
          ✕
        </button>
      </div>
    </div>
  );
};