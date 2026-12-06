/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_TEST_SURVEYOR_TOKEN?: string;
  readonly VITE_TEST_REVIEWER_TOKEN?: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
