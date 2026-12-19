/**
 * Whether the demo banner was closed in this visit (D-77). Kept apart from
 * privacy.ts so the banner's browser script imports only this key.
 */
export const BANNER_CLOSED_KEY = 'agency.bannerClosed';

/**
 * Runs inline in <head>, before the banner is painted: if the visitor
 * closed it in this tab, <html> gets `data-agency-banner-closed` and CSS
 * hides the banner, so the next page has no flash and no layout shift.
 */
export const BANNER_RESTORE_SCRIPT = `try{if(sessionStorage.getItem(${JSON.stringify(BANNER_CLOSED_KEY)})==="1")document.documentElement.setAttribute("data-agency-banner-closed","")}catch(e){}`;
