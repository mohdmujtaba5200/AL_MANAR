import { CognitoUserPool, CognitoUser, AuthenticationDetails } from 'amazon-cognito-identity-js';
import { CFG } from './config';

// Editor sign-in with email + password (Cognito user pool). Tokens are kept by the library in the browser.
const pool = () => new CognitoUserPool({ UserPoolId: CFG.userPoolId, ClientId: CFG.clientId });
const user = (email) => new CognitoUser({ Username: email, Pool: pool() });

export const currentSession = () =>
  new Promise((resolve) => {
    const u = pool().getCurrentUser();
    if (!u) return resolve(null);
    u.getSession((err, s) => resolve(err || !s?.isValid() ? null : s));
  });

export const signIn = (email, password) =>
  new Promise((resolve, reject) => {
    const u = user(email);
    u.authenticateUser(new AuthenticationDetails({ Username: email, Password: password }), {
      onSuccess: (session) => resolve({ session }),
      onFailure: reject,
      // First login with the temporary password: the person must choose a new one.
      newPasswordRequired: () =>
        resolve({ newPassword: (pw) => new Promise((ok, no) => u.completeNewPasswordChallenge(pw, {}, { onSuccess: ok, onFailure: no })) }),
    });
  });

export const signOut = () => pool().getCurrentUser()?.signOut();
export const forgot = (email) => new Promise((ok, no) => user(email).forgotPassword({ onSuccess: ok, onFailure: no }));
export const resetPassword = (email, code, pw) => new Promise((ok, no) => user(email).confirmPassword(code, pw, { onSuccess: ok, onFailure: no }));
