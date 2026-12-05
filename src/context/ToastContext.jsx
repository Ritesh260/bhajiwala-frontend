"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  CircleCheck,
  CircleX,
  Info,
  X,
} from "lucide-react";

const ToastContext = createContext(null);

const toastStyles = {
  success: {
    icon: CircleCheck,
    classes: "border-green-200 bg-white text-green-700",
  },
  error: {
    icon: CircleX,
    classes: "border-red-200 bg-white text-red-700",
  },
  info: {
    icon: Info,
    classes: "border-blue-200 bg-white text-blue-700",
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [confirmation, setConfirmation] = useState(null);
  const confirmationResolver = useRef(null);
  const cancelButtonRef = useRef(null);
  const timers = useRef(new Map());

  const dismissToast = useCallback((id) => {
    const timer = timers.current.get(id);
    if (timer) clearTimeout(timer);
    timers.current.delete(id);
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = "success") => {
      const id = `${Date.now()}-${Math.random()}`;
      const toastType = toastStyles[type] ? type : "info";

      setToasts((current) => [...current, { id, message, type: toastType }]);
      timers.current.set(
        id,
        setTimeout(() => dismissToast(id), 4500)
      );
    },
    [dismissToast]
  );

  const confirmAction = useCallback((options) => {
    if (confirmationResolver.current) {
      confirmationResolver.current(false);
    }

    return new Promise((resolve) => {
      confirmationResolver.current = resolve;
      setConfirmation({
        title: options.title || "Are you sure?",
        message: options.message || "This action cannot be undone.",
        confirmLabel: options.confirmLabel || "Confirm",
        cancelLabel: options.cancelLabel || "Cancel",
        destructive: options.destructive ?? false,
      });
    });
  }, []);

  const finishConfirmation = useCallback((confirmed) => {
    confirmationResolver.current?.(confirmed);
    confirmationResolver.current = null;
    setConfirmation(null);
  }, []);

  useEffect(() => {
    if (!confirmation) return undefined;

    const previousFocus = document.activeElement;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") finishConfirmation(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    cancelButtonRef.current?.focus();

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [confirmation, finishConfirmation]);

  useEffect(
    () => () => {
      timers.current.forEach((timer) => clearTimeout(timer));
      timers.current.clear();
      confirmationResolver.current?.(false);
    },
    []
  );

  return (
    <ToastContext.Provider value={{ showToast, confirmAction }}>
      {children}

      <div
        className="fixed right-4 top-4 z-[100] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-3"
        aria-live="polite"
        aria-relevant="additions removals"
      >
        {toasts.map((toast) => {
          const Icon = toastStyles[toast.type].icon;

          return (
            <div
              key={toast.id}
              role={toast.type === "error" ? "alert" : "status"}
              className={`flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-xl ${toastStyles[toast.type].classes}`}
            >
              <Icon size={21} className="mt-0.5 shrink-0" />
              <p className="flex-1 text-sm font-medium leading-6 text-gray-800">
                {toast.message}
              </p>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="rounded-lg p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={17} />
              </button>
            </div>
          );
        })}
      </div>

      {confirmation && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-gray-950/45 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) finishConfirmation(false);
          }}
        >
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirmation-title"
            aria-describedby="confirmation-message"
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
          >
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <CircleX size={25} />
            </div>
            <h2
              id="confirmation-title"
              className="text-xl font-bold text-gray-900"
            >
              {confirmation.title}
            </h2>
            <p
              id="confirmation-message"
              className="mt-2 leading-6 text-gray-600"
            >
              {confirmation.message}
            </p>
            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                ref={cancelButtonRef}
                onClick={() => finishConfirmation(false)}
                className="rounded-xl border border-gray-200 px-5 py-3 font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                {confirmation.cancelLabel}
              </button>
              <button
                type="button"
                onClick={() => finishConfirmation(true)}
                className={`rounded-xl px-5 py-3 font-semibold text-white transition ${
                  confirmation.destructive
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-green-600 hover:bg-green-700"
                }`}
              >
                {confirmation.confirmLabel}
              </button>
            </div>
          </section>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used inside ToastProvider");
  }

  return context;
}
