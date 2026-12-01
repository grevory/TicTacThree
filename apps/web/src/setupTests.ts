import '@testing-library/jest-dom/vitest';

// jsdom has <dialog> but not its methods. This mirrors what browsers do that the app relies on:
// showModal() opens it, and close() closes it and fires 'close' (browsers also fire 'close' when
// Escape dismisses a modal dialog, which the app treats the same way).
if (typeof HTMLDialogElement !== 'undefined' && !HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    if (!this.open) return;
    this.open = false;
    this.dispatchEvent(new Event('close'));
  };
}
