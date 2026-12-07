/**
 * The frame every page's content sits in, matching the KPI page:
 *   content width = min(1320px, main panel width − 2 × gutter)
 *   gutter        = 16px on phones, 24px from 640px, 40px from 1024px
 * so 358px at a 390px screen, 1250px at 1440px, and 1320px from about 1510px up, centred.
 * The top bar uses the same frame so its edges line up with the page.
 * Narrow reading blocks (Overview chat, page-not-found card) sit centred inside it.
 */
export const PAGE_FRAME = "mx-auto w-full max-w-page px-4 sm:px-6 lg:px-10";
