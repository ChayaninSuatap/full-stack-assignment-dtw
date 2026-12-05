import { persistentMap } from "@nanostores/persistent";
import type { Role } from "@/types/role";

/** Temporary state for the login page (localStorage keys `login:*`), kept out of the URL. */
export type LoginStore = {
  /** Page to go back to after login: set by the route guard and by an expired session. */
  next?: string;
  /** The session could not be renewed: the login page toasts it once, then removes it. */
  expired?: "true";
  /** Portal picked on the landing page: the login button label. */
  portal?: Role;
};

export const $login = persistentMap<LoginStore>("login:");

export const loginActions = {
  choosePortal: (portal: Role): void => {
    $login.setKey("portal", portal);
  },

  /** A guarded page needs a login: come back to `next` afterwards. */
  requireLogin: (next: string): void => {
    $login.setKey("next", next);
  },

  /** The session is over: toast on the login page, then come back to `next`. */
  expire: (next: string): void => {
    $login.setKey("next", next);
    $login.setKey("expired", "true");
  },

  /** After the login page has shown the toast. */
  clearExpired: (): void => {
    $login.setKey("expired", undefined);
  },

  /** After login / register: everything here has been used. */
  clear: (): void => {
    $login.setKey("next", undefined);
    $login.setKey("expired", undefined);
    $login.setKey("portal", undefined);
  },
};
