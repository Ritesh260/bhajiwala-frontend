"use client";

import { useEffect, useState } from "react";

const DISMISSED_KEY = "bhajiwala-install-dismissed";

export default function InstallPrompt() {
  const [installEvent, setInstallEvent] = useState(null);
  const [visible, setVisible] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true;
    const dismissed = window.localStorage.getItem(DISMISSED_KEY) === "true";
    const ios = /iphone|ipad|ipod/i.test(window.navigator.userAgent);
    const initializeTimer = window.setTimeout(() => {
      setIsIOS(ios);
      if (!standalone && !dismissed && ios) setVisible(true);
    }, 0);
    const fallbackTimer = window.setTimeout(() => {
      if (!standalone && !dismissed) setVisible(true);
    }, 4000);

    const handlePrompt = (event) => {
      window.clearTimeout(fallbackTimer);
      event.preventDefault();
      setInstallEvent(event);
      if (!standalone && !dismissed) setVisible(true);
    };
    const handleInstalled = () => {
      setVisible(false);
      setInstallEvent(null);
      setShowHelp(false);
    };

    window.addEventListener("beforeinstallprompt", handlePrompt);
    window.addEventListener("appinstalled", handleInstalled);

    if ("serviceWorker" in navigator) {
      const registerWorker = () =>
        navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
      if (document.readyState === "complete") registerWorker();
      else window.addEventListener("load", registerWorker, { once: true });
    }

    return () => {
      window.clearTimeout(initializeTimer);
      window.clearTimeout(fallbackTimer);
      window.removeEventListener("beforeinstallprompt", handlePrompt);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  if (!visible) return null;

  const install = async () => {
    if (showHelp) {
      dismiss();
      return;
    }
    if (!installEvent) {
      setShowHelp(true);
      return;
    }

    await installEvent.prompt();
    const choice = await installEvent.userChoice;
    setInstallEvent(null);
    if (choice.outcome === "accepted") setVisible(false);
    else {
      window.localStorage.setItem(DISMISSED_KEY, "true");
      setShowHelp(true);
    }
  };

  const dismiss = () => {
    window.localStorage.setItem(DISMISSED_KEY, "true");
    setVisible(false);
  };

  return (
    <aside className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+0.75rem)] z-[70] mx-auto max-w-md rounded-2xl border border-green-100 bg-white p-4 shadow-xl sm:bottom-[calc(env(safe-area-inset-bottom)+1.25rem)]">
      <div className="flex items-start gap-3">
        <img src="/icons/bhajiwala-192.png" alt="" className="h-11 w-11 rounded-xl" />
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-gray-900">Install BhajiWala</p>
          <p className="mt-0.5 text-sm text-gray-600">Add the customer app to your home screen.</p>
          {showHelp && (
            <p className="mt-2 text-sm text-gray-600">
              {isIOS
                ? "In Safari, tap Share, then Add to Home Screen."
                : "Open your browser menu and choose Install app or Add to Home screen."}
            </p>
          )}
        </div>
        <button type="button" onClick={dismiss} aria-label="Dismiss install suggestion" className="rounded-lg px-2 text-gray-400 hover:bg-gray-100">&times;</button>
      </div>
      <div className="mt-3 flex justify-end gap-2">
        <button type="button" onClick={dismiss} className="rounded-xl px-3 py-2 text-sm font-medium text-gray-600">Not now</button>
        <button type="button" onClick={install} className="rounded-xl bg-green-700 px-4 py-2 text-sm font-semibold text-white">{showHelp ? "Got it" : "Install"}</button>
      </div>
    </aside>
  );
}

