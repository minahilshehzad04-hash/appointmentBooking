interface LoadingProps {
  text?: string;
  fullScreen?: boolean;
}

export default function Loading({
  text = "Loading...",
  fullScreen = false,
}: LoadingProps) {
  return (
    <div
      className={`flex items-center justify-center gap-3 ${
        fullScreen ? "min-h-screen" : "py-8"
      }`}
    >
      <div className="h-6 w-6 animate-spin rounded-full border-4 border-teal-100 border-t-teal-700" />
      <span className="text-sm font-medium text-slate-600">{text}</span>
    </div>
  );
}