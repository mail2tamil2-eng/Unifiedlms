/**
 * Sign-in mode (D-32). By default the app opens signed in as the demo Org Admin (`DEMO_ORG_ADMIN`): there is no
 * sign-in page and no Sign out, and the user menu's "Demo: view as role" switches roles. Build or run with
 * `VITE_SIGN_IN=1` to bring back the sign-in page, Sign out and the signed-out guards, unchanged.
 */
export const SIGN_IN_REQUIRED: boolean = import.meta.env.VITE_SIGN_IN === '1';
