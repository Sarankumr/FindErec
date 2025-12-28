// ToastContext.tsx
import React, {createContext, useContext, useState, useCallback} from 'react';
import ToastComponent from '../components/toast/ToastComponent';

interface ToastConfig {
  message: string;
  icon1?: string;
  icon2?: string;
  bgColor?: string;
  autoHide?: boolean;
  timeOut?: number;
  type?: 'success' | 'error' | 'warning' | 'loading' | 'info';
}

interface ToastContextType {
  showToast: (config: ToastConfig) => void;
  hideToast: () => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [visible, setVisible] = useState(false);
  const [toastData, setToastData] = useState<ToastConfig>({
    message: '',
    icon1: undefined,
    icon2: 'close',
    bgColor: '#333',
    type: 'success',
    autoHide: true
  });

  const showToast = useCallback((config: ToastConfig) => {
    setToastData({
      message: config.message,
      icon1: config.type === 'loading' ? 'spinner' : config.type === 'info' ? 'information-circle' : config.icon1 ?? 'checkmark-circle-outline',
      icon2: config.type === 'info' ? '' : config.icon2 || 'close',
      bgColor: config.type  === 'success' ? '#14AE5C' : config.type === 'error' ? 'red' : config.type === 'warning' ? 'yellow' : config.type === 'info' ? '#fb923c' : '#AD113A',
      type: config.type ?? 'success',
      autoHide: config.type === 'info' ? false : config.autoHide ?? true,
      timeOut: config.timeOut ?? 3000
    });
    setVisible(true);
  }, []);

  const hideToast = useCallback(() => {
    setVisible(false);
  }, []);

  return (
    <ToastContext.Provider value={{showToast, hideToast}}>
      {children}
      <ToastComponent
        visible={visible}
        onClose={hideToast}
        message={toastData.message}
        icon1={toastData.icon1}
        icon2={toastData.icon2}
        bgColor={toastData.bgColor ?? '#14AE5C'}
        autoHide={toastData.autoHide}
        timeOut={toastData.timeOut}
      />
    </ToastContext.Provider>
  );
};

export const useToast = (): ToastContextType => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
