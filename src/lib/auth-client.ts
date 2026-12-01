import { createAuthClient } from "better-auth/react";

// Same origin as the app, so the client can find /api/auth without a base URL.
export const authClient = createAuthClient();
