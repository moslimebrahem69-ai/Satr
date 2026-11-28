export const toast = (msg: string) => { if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("satr-toast", { detail: msg })); };
