/** Kinds of resource the Library page manages; later tasks add the rest (M21-02b, M21-02c). */
export const LIBRARY_TABS = ['elements', 'steps', 'formulas', 'forms', 'popups'] as const;
export type LibraryTab = (typeof LIBRARY_TABS)[number];
