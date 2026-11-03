declare namespace NodeJS {
  interface ProcessEnv {
    INTERNAL_BACKEND_URL?: string;
    BACKEND_URL?: string;
    NEXT_PUBLIC_BACKEND_URL?: string;
    GRAPH_REBUILD_SECRET_KEY?: string;
  }
}
