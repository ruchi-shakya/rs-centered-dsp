import { useEffect } from "react";

const MESSAGE_SELECTORS = [
  "div.cb-field-error",
  "div.border-red-200.bg-red-50",
  "div.border-red-300.bg-red-50",
  "div.text-red-500",
  "div.text-red-600",
  "div.text-red-700",
  "p.text-red-500",
  "p.text-red-600",
  "p.text-red-700",
  "span.text-red-500",
  "span.text-red-600",
  "span.text-red-700",
].join(", ");

const DISMISS_AFTER_MS = 10_000;

function isLikelyTransientMessage(element: HTMLElement) {
  const text = element.textContent?.trim() ?? "";
  if (!text) return false;
  if (text === "*") return false;
  if (text.length <= 1) return false;
  if (element.closest("button, a, input, select, textarea")) return false;
  if (element.closest("[data-persist-summary='true']")) return false;
  return true;
}

export default function AutoDismissMessages() {
  useEffect(() => {
    const timers = new WeakMap<HTMLElement, number>();

    const scheduleDismiss = (element: HTMLElement) => {
      if (!isLikelyTransientMessage(element)) return;
      if (timers.has(element)) return;
      const timer = window.setTimeout(() => {
        element.style.setProperty("display", "none", "important");
        element.setAttribute("data-auto-dismissed", "true");
      }, DISMISS_AFTER_MS);
      timers.set(element, timer);
    };

    const scan = (root: ParentNode) => {
      if (!(root instanceof HTMLElement)) return;
      if (root.matches(MESSAGE_SELECTORS)) scheduleDismiss(root);
      root.querySelectorAll<HTMLElement>(MESSAGE_SELECTORS).forEach(scheduleDismiss);
    };

    document.querySelectorAll<HTMLElement>(MESSAGE_SELECTORS).forEach(scheduleDismiss);

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        mutation.addedNodes.forEach((node) => {
          if (!(node instanceof HTMLElement)) return;
          scan(node);
        });
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
    };
  }, []);

  return null;
}
