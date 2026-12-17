import { createContext, useContext, useEffect, useRef, useState } from "react";

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toast, setToast] = useState(null);
  const timerRef = useRef(null);

  const showToast = (message, type = "error") => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    setToast({ message, type });

    timerRef.current = setTimeout(() => {
      setToast(null);
      timerRef.current = null;
    }, 3500);
  };

  useEffect(() => {
    const handleToast = (event) => {
      showToast(event.detail.message, event.detail.type || "error");
    };

    window.addEventListener("app:toast", handleToast);

    return () => {
      window.removeEventListener("app:toast", handleToast);

      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      {toast && (
        <div
          role="alert"
          className={`fixed top-5 right-5 z-[9999] px-5 py-4 rounded-xl shadow-xl text-white ${
            toast.type === "success"
              ? "bg-green-600"
              : toast.type === "warning"
                ? "bg-yellow-600"
                : "bg-red-600"
          }`}>
          {toast.message}
        </div>
      )}
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  return useContext(ToastContext);
};
