import React, { useMemo, useRef } from 'react';



type ButtonType = 'solid' | 'outline';


interface UseFooterActionsProps {
  onSave?: () => void;
  onCancel?: () => void;
  onDelete?: () => void;
  customActions?: ButtonAction[];
}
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




function deepCompare(a: any, b: any): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}




function useDeepCompareMemo<T>(factory: () => T, deps: any[]): T {
  const previousDeps = useRef<any[]>();
  const previousValue = useRef<T>();

  if (!previousDeps.current || !deepCompare(previousDeps.current, deps)) {
    previousDeps.current = deps;
    previousValue.current = factory();
  }

  return previousValue.current as T;
}

export const useFooterActions = ({
  onSave,
  onCancel,
  onDelete,
  customActions = [],
}: UseFooterActionsProps): ButtonAction[] => {
  return useDeepCompareMemo(() => {
    const baseActions: ButtonAction[] = [
      ...(onCancel
        ? [
            {
              id: 1,
              label: 'Cancel',
              onPress: onCancel,
              type: 'outline' as const,
              backgroundColor: '#FFFFFF',
              textColor: '#555555',
              iconColor: '#555555',
            },
          ]
        : []),

      ...(onDelete
        ? [
            {
              id: 2,
              label: 'Delete',
              onPress: onDelete,
              type: 'outline' as const,
              backgroundColor: '#fff0f0',
              textColor: '#d9534f',
              iconColor: '#d9534f',
            },
          ]
        : []),

      ...(onSave
        ? [
            {
              id: 3,
              label: 'Save',
              onPress: onSave,
              type: 'solid' as const,
              backgroundColor: colors.primary,
              textColor: '#FFFFFF',
              iconColor: '#FFFFFF',
            },
          ]
        : []),
    ];

    // Combine base + custom actions safely
    const finalActions = [...baseActions, ...customActions].map((action, index) => ({
      ...action,
      id: action.id ?? index + 1, // Ensure unique IDs
    }));
    console.log('@@@ finalActions ===>>>', finalActions)
    return finalActions;
  }, [onSave, onCancel, onDelete, customActions]);
};
