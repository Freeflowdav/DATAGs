import { createContext } from "react";

/**
 * v2 (4.12): true inside a report section that folds. The section's own title is then the fold's button, so
 * BlockTitle shows only its line of help, and charts are drawn from the start, so a closed section prints complete.
 */
export const InFold = createContext(false);
