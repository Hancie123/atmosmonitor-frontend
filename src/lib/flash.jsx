import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const FlashContext = createContext(null);

/**
 * In-memory flash messages (success / error) and the one-time device token.
 * Deliberately not stored in history state or storage, so a provisioned token
 * cannot be recovered from the browser after the page is left.
 */
export function FlashProvider({ children }) {
    const [flash, setFlashState] = useState({});

    const setFlash = useCallback((next) => setFlashState({ ...next, id: Date.now() }), []);
    const clearDeviceToken = useCallback(() => setFlashState(({ deviceToken, ...rest }) => rest), []);

    const value = useMemo(() => ({ flash, setFlash, clearDeviceToken }), [flash, setFlash, clearDeviceToken]);

    return <FlashContext.Provider value={value}>{children}</FlashContext.Provider>;
}

export function useFlash() {
    const context = useContext(FlashContext);

    if (!context) {
        throw new Error('useFlash must be used inside <FlashProvider>');
    }

    return context;
}
