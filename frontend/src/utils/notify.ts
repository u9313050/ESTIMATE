import notify from "devextreme/ui/notify";

export type NotifyType = "success" | "error" | "info";

export function showMessage(message: string, type: NotifyType = "info", displayTime = 2200) {
  notify(
    {
      message,
      type,
      displayTime,
      width: "auto",
      minWidth: 320,
      maxWidth: 560,
      position: {
        my: "center",
        at: "center",
        of: window
      }
    }
  );
}
