import { createContext, useContext } from 'react';
export const AuthCtx = createContext();
export const ToastCtx = createContext(() => {});
export const ThemeCtx = createContext();
export const useAuth = () => useContext(AuthCtx);
export const useToast = () => useContext(ToastCtx);
export const useTheme = () => useContext(ThemeCtx);
