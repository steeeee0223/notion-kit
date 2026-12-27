import { AlertDialog as Primitive } from "@base-ui/react/alert-dialog";

import { cn } from "@notion-kit/cn";

import { Button } from "./button";
import { popup } from "./design";
import {
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogTitle,
} from "./dialog";

const AlertDialog = Primitive.Root;
const AlertDialogTrigger = Primitive.Trigger;
const AlertDialogPortal = Primitive.Portal;
const AlertDialogOverlay = DialogOverlay;
const AlertDialogHeader = DialogHeader;
const AlertDialogFooter = DialogFooter;
const AlertDialogTitle = DialogTitle;
const AlertDialogDescription = DialogDescription;

interface AlertDialogContentProps extends Primitive.Popup.Props {
  container?: Primitive.Portal.Props["container"];
}

function AlertDialogContent({
  container,
  className,
  ...props
}: AlertDialogContentProps) {
  return (
    <AlertDialogPortal container={container}>
      <AlertDialogOverlay />
      <Primitive.Popup
        data-slot="alert-dialog-content"
        className={cn(
          popup({ type: "dialog" }),
          "max-w-[calc(100%-2rem)] md:max-w-sm",
          className,
        )}
        {...props}
      />
    </AlertDialogPortal>
  );
}

function AlertDialogCancel(props: Primitive.Close.Props) {
  return (
    <Primitive.Close
      data-slot="alert-dialog-cancel"
      render={<Button className="w-full" />}
      {...props}
    />
  );
}

function AlertDialogAction(props: Primitive.Close.Props) {
  return (
    <Primitive.Close
      data-slot="alert-dialog-action"
      render={<Button variant="solid:blue" className="w-full" />}
      {...props}
    />
  );
}

export {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogPortal,
  AlertDialogOverlay,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogCancel,
  AlertDialogAction,
};
