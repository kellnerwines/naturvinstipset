/** adminRating 0 betyder "inte betygsatt" och räknas varken som röst eller som recension. */
export const hasEditorialRating = (wine: { adminRating: number }) => wine.adminRating >= 1 && wine.adminRating <= 5;
