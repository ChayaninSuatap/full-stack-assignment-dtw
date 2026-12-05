/** httpOnly cookie with the short-lived access token, sent on every request. */
export const ACCESS_COOKIE = 'access_token';

/** httpOnly cookie with the refresh token, sent only to the auth routes. */
export const REFRESH_COOKIE = 'refresh_token';
export const REFRESH_COOKIE_PATH = '/auth';
