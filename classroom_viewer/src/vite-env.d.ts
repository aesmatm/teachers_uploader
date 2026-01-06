/// <reference types="vite/client" />

interface Window {
  electronAPI?: {
    getConfig: () => Promise<any>;
    openFile: (filePath: string) => Promise<void>;
    downloadAndOpen: (url: string, filename: string, localPath?: string, token?: string) => Promise<{ success: boolean; error?: string }>;
    secureStorage?: {
      set: (key: string, value: string) => Promise<{ success: boolean; error?: string }>;
      get: (key: string) => Promise<{ success: boolean; value?: string; error?: string }>;
      remove: (key: string) => Promise<{ success: boolean; error?: string }>;
    };
  };
}

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module '*.png' {
  const src: string;
  export default src;
}

declare module '*.jpg' {
  const src: string;
  export default src;
}

declare module '*.jpeg' {
  const src: string;
  export default src;
}

declare module '*.svg' {
  const src: string;
  export default src;
}
