import { Toaster as Sonner } from "sonner";

const Toaster = ({ ...props }) => {
  return (
    <Sonner
      position="top-right"
      richColors
      closeButton
      toastOptions={{
        classNames: {
          toast:
            "rounded-xl border border-neutral-200 bg-white text-neutral-950 shadow-lg",
          title: "text-sm font-semibold text-neutral-950",
          description: "text-sm text-neutral-500",
          actionButton:
            "rounded-lg bg-neutral-950 px-3 py-1.5 text-sm font-medium text-white",
          cancelButton:
            "rounded-lg bg-neutral-100 px-3 py-1.5 text-sm font-medium text-neutral-950",
          closeButton:
            "border border-neutral-200 bg-white text-neutral-500 hover:bg-neutral-100",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };