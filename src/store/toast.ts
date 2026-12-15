import { atom, getDefaultStore } from "jotai";

export type ToastVariant = "info" | "success" | "error";

export interface ToastState {
  id: number;
  title: string;
  visible: boolean;
  duration: number;
  variant: ToastVariant;
}

export const toastAtom = atom<ToastState>({
  id: 0,
  title: "",
  visible: false,
  duration: 2400,
  variant: "info",
});

const store = getDefaultStore();

export const showToast = (title: string, variant: ToastVariant = "info", duration = 2400) => {
  store.set(toastAtom, { id: Date.now(), title, visible: true, duration, variant });
};

export const hideToast = () => {
  store.set(toastAtom, (prev) => ({ ...prev, visible: false }));
};
