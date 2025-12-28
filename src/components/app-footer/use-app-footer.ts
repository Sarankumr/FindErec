import { useCallback, useEffect } from 'react';
import { useFooterContext } from './app-footer-provider';

type ButtonType = 'solid' | 'outline';
interface ButtonAction {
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

interface UseAppFooterProps {
  actions?: ButtonAction[];
  onPress?: () => void;
}

export const useAppFooter = ({ actions: customActions, onPress }: UseAppFooterProps = {}) => {

  const context = useFooterContext();

  const { isComponentHidden, toggleComponentVisibility, handleAction, actions, setActions, setIsComponentHidden } = context;

  useEffect(() => {
    if (customActions) {
      setActions(customActions);
    }
  }, [customActions, setActions, isComponentHidden]);

  const footerActions = customActions || (onPress ? actions.map((action) => ({ ...action, onPress })) : actions);

  const executeAction = useCallback((action: () => void) => { handleAction(action); }, [handleAction]);

  return {
    isFooterVisible: !isComponentHidden,
    toggleFooterVisibility: toggleComponentVisibility,
    actions: footerActions,
    executeAction,
    setIsFooterVisible: setIsComponentHidden,
    setActions,
  };
};