/** Keeps number ranges such as 15–20% on one line. */
export const nb = (text: string) => text.replace(/(\d)–(\d)/g, "$1\u2060–\u2060$2");
