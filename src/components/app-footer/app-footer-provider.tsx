// src/components/app-footer/app-footer-provider.tsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import AppFooter from './app-footer';

type ButtonType = 'solid' | 'outline';
export interface ButtonAction {
  id: number;
  label: string;
  onPress: () => void;
  hidden?: boolean;
  disabled?: boolean;
  type: ButtonType;
  backgroundColor?: string;
  textColor?: string;
  icon?: string;
  iconColor?: string;
}

interface FooterContextType {
  isComponentHidden: boolean;
  toggleComponentVisibility: () => void;
  handleAction: (action: () => void) => void;
  actions: ButtonAction[];
  setActions: (actions: ButtonAction[]) => void;
  setIsComponentHidden: (hidden: boolean) => void;
}

const FooterContext = createContext<FooterContextType | undefined>(undefined);

interface AppFooterProviderProps {
  children: React.ReactNode;
  actions?: ButtonAction[];
}

export const defaultFooterActions: ButtonAction[] = [
  {
    id: 1,
    type: 'outline' as const,
    label: 'Cancel',
    onPress: () => {},
    hidden: false,
    disabled: false,
    backgroundColor: '#FFFFFF',
    textColor: '#000000',
  },
  {
    id: 2,
    type: 'solid' as const,
    label: 'Delete Selected',
    onPress: () => {},
    hidden: false,
    backgroundColor: '#AD113A',
    textColor: '#FFFFFF',
  },
  {
    id: 3,
    type: 'solid' as const,
    label: 'Save List',
    onPress: () => {},
    hidden: false,
    disabled: false,
    backgroundColor: '#34C759',
    textColor: '#FFFFFF',
  },
];

export const AppFooterProvider: React.FC<AppFooterProviderProps> = ({ children, actions: initialActions }) => {
  const [isComponentHidden, setIsComponentHidden] = useState(true);
  const [actions, setActions] = useState<ButtonAction[]>(initialActions || defaultFooterActions);

  const handleAction = (action: () => void) => {
    action();
  };

  const toggleComponentVisibility = () => {
    setIsComponentHidden((prev) => !prev);
  };

  const contextValue: FooterContextType = {
    isComponentHidden,
    toggleComponentVisibility,
    handleAction,
    actions,
    setActions,
    setIsComponentHidden,
  };


  return (
    <FooterContext.Provider value={contextValue}>
      {children}
      {isComponentHidden ? null : <AppFooter actions={actions} />}
    </FooterContext.Provider>
  );
};

export const useFooterContext = () => {
  const context = useContext(FooterContext);
  if (!context) {
    throw new Error('useFooterContext must be used within an AppFooterProvider');
  }
  return context;
};
