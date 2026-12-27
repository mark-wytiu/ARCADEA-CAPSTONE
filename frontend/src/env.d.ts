import 'axios';

interface NetworkInformation {
    saveData?: boolean;
    effectiveType?: string;
}

declare global {
    interface Window {
        gtag?: (...args: unknown[]) => void;
    }
    interface Navigator {
        connection?: NetworkInformation;
        mozConnection?: NetworkInformation;
        webkitConnection?: NetworkInformation;
    }
}

declare module 'axios' {
    interface InternalAxiosRequestConfig {
        metadata?: { startTime: number };
    }
}
