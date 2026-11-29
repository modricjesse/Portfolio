import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { SCOPES } from './workspaceScopes';

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

export const googleAuthProvider = new GoogleAuthProvider();
for (const scope of SCOPES) {
  googleAuthProvider.addScope(scope);
}

export const googleCalendarReconnectProvider = new GoogleAuthProvider();
for (const scope of SCOPES) {
  googleCalendarReconnectProvider.addScope(scope);
}
googleCalendarReconnectProvider.setCustomParameters({
  prompt: 'consent select_account',
});
