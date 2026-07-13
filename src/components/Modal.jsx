import { useEffect, useState, memo } from "react";
import { FiX } from "react-icons/fi";

function Modal({ open, onClose, title, children }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!open) return;


    let raf1 = requestAnimationFrame(() => {
      raf1 = requestAnimationFrame(() => setVisible(true));
    });

    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);

    return () => {
      cancelAnimationFrame(raf1);
      window.removeEventListener("keydown", onKey);
      setVisible(false);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/40  backdrop-blur-sm" onClick={onClose} />

      <div
        className={`relative w-full max-w-md rounded-3xl bg-white shadow-2xl p-7 md:p-8 transition-all duration-300 ease-[cubic-bezier(.16,1,.3,1)] ${
          visible ? "opacity-100 scale-100" : "opacity-0 scale-95"
        }`}
      >
        <div className="flex items-center justify-between mb-8">
          <h3 className="font-serif text-2xl text-[#12232B]">{title}</h3>
          <button
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#12232B] transition"
          >
            <FiX size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default memo(Modal);