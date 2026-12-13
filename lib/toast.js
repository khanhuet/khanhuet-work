// Client helper: show a small message at the bottom of the screen.
export const toast = (msg) => {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('kh-toast', { detail: msg }))
}
