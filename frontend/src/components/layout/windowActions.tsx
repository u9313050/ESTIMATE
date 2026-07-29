import { createContext, useContext, useEffect } from "react";

export type WindowActionKey = "clear" | "search" | "new" | "save" | "delete" | "print";

export type WindowActions = Partial<Record<WindowActionKey, () => void | Promise<void>>>;

type WindowActionContextValue = {
  registerActions: (actions: WindowActions) => void;
};

export const WindowActionContext = createContext<WindowActionContextValue | null>(null);

export const useWindowActions = (actions: WindowActions) => {
  const context = useContext(WindowActionContext);

  useEffect(() => {
    context?.registerActions(actions);
  }, [actions, context]);
};
