import { createContext, useContext, useState, useCallback } from 'react';

const ErrorContext = createContext({ hasError: false, setHasError: () => {} });

export function ErrorProvider({ children }) {
  const [hasError, setHasError] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  const updateError = useCallback((value) => {
    setHasError(value);
    if (!value) setDismissed(false); // 에러 해소 시 dismiss 초기화
  }, []);

  return (
    <ErrorContext.Provider value={{ hasError, setHasError: updateError, dismissed, setDismissed }}>
      {children}
    </ErrorContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useError() {
  return useContext(ErrorContext);
}
