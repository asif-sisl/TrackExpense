import { LoaderCircle } from "lucide-react";

const Loader = ({ message = "Loading...", fullScreen = false }) => {
  return (
    <div
      className={`flex flex-col items-center
        justify-center gap-3
        ${fullScreen ? "min-h-screen" : "py-12"}`}
      role="status"
    >
      <LoaderCircle size={32} className="animate-spin text-primary-600" />

      <p className="text-sm text-slate-500">{message}</p>
    </div>
  );
};

export default Loader;
