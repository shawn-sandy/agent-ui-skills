import * as React from 'react';
// The sibling projection, composed rather than re-typed - see ui-compose. Under a
// selective install of this skill alone the import dangles; the file is reference
// material and is never executed.
import { AukButton } from '../../ui-button/references/react-demo';

/**
 * Writes the native autofocus attribute. Client-side rendering turns the autoFocus prop
 * into a focus() call at mount and never writes the attribute; at mount this dialog or
 * popover is still closed, so that call does nothing, and showModal() or the popover
 * then looks for an attribute that is not there.
 */
const nativeAutofocus = (el: HTMLElement | null) => {
  el?.setAttribute('autofocus', '');
};

type FocusRef = { current: HTMLElement | null };

export interface AukDialogProps
  extends Omit<
    React.DialogHTMLAttributes<HTMLDialogElement>,
    'aria-describedby' | 'aria-labelledby' | 'onClose' | 'open' | 'title'
  > {
  id: string;
  title: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  returnFocusRef?: FocusRef;
  fallbackId?: string;
  closeLabel?: string;
}

function cx(...values: Array<string | undefined>) {
  return values.filter(Boolean).join(' ');
}

export function AukDialog({
  id,
  title,
  children,
  footer,
  open,
  onOpenChange,
  returnFocusRef,
  fallbackId,
  closeLabel = 'Close dialog',
  className,
  onClick,
  onPointerDown,
  ...props
}: AukDialogProps) {
  const dialogRef = React.useRef<HTMLDialogElement>(null);
  const titleId = `${id}-title`;
  const bodyId = `${id}-body`;

  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
      return;
    }

    if (!open && dialog.open) dialog.close();
  }, [open]);

  const restoreFocus = React.useCallback(() => {
    const fallback = fallbackId ? document.getElementById(fallbackId) : null;
    const target = returnFocusRef?.current?.isConnected ? returnFocusRef.current : fallback;

    window.setTimeout(() => {
      if (target?.isConnected) {
        target.focus();
        return;
      }

      const dialog = dialogRef.current;
      const active = document.activeElement;
      if (active instanceof HTMLElement && dialog?.contains(active)) active.blur();
    }, 0);
  }, [fallbackId, returnFocusRef]);

  const handleClose = React.useCallback(() => {
    onOpenChange(false);
    restoreFocus();
  }, [onOpenChange, restoreFocus]);

  // A press on content released over the backdrop also clicks the dialog itself, so
  // close only when the press started on the backdrop too.
  const pressedBackdropRef = React.useRef(false);

  const handleBackdropPointerDown: React.PointerEventHandler<HTMLDialogElement> = (event) => {
    onPointerDown?.(event);
    pressedBackdropRef.current = event.target === event.currentTarget;
  };

  const handleBackdropClick: React.MouseEventHandler<HTMLDialogElement> = (event) => {
    onClick?.(event);
    const fromBackdrop = pressedBackdropRef.current && event.target === event.currentTarget;
    pressedBackdropRef.current = false;
    if (!event.defaultPrevented && fromBackdrop) {
      onOpenChange(false);
    }
  };

  return (
    <dialog
      {...props}
      ref={dialogRef}
      className={cx('auk-dialog', className)}
      id={id}
      aria-labelledby={titleId}
      aria-describedby={bodyId}
      data-dialog-fallback={fallbackId}
      onPointerDown={handleBackdropPointerDown}
      onClick={handleBackdropClick}
      onClose={handleClose}
    >
      <div data-part="header">
        <h2 id={titleId}>{title}</h2>
        <AukButton
          type="button"
          variant="secondary"
          iconOnly
          data-part="close"
          data-dialog-close=""
          aria-label={closeLabel}
          onClick={() => onOpenChange(false)}
        >
          <span data-part="icon" aria-hidden="true">
            &times;
          </span>
        </AukButton>
      </div>

      <div data-part="body" id={bodyId}>
        {children}
      </div>

      {footer ? <div data-part="footer">{footer}</div> : null}
    </dialog>
  );
}

export function AukDialogDemo() {
  const [open, setOpen] = React.useState(false);
  const openerRef = React.useRef<HTMLButtonElement>(null);

  return (
    <div>
      <AukButton
        type="button"
        data-dialog-open="confirm-delete"
        ref={openerRef}
        onClick={() => setOpen(true)}
      >
        Delete account
      </AukButton>

      <AukDialog
        id="confirm-delete"
        title="Delete this account?"
        open={open}
        onOpenChange={setOpen}
        returnFocusRef={openerRef}
        footer={
          <>
            <AukButton
              type="button"
              variant="secondary"
              data-dialog-close=""
              ref={nativeAutofocus}
              onClick={() => setOpen(false)}
            >
              Keep account
            </AukButton>
            <AukButton type="button" variant="destructive">
              Delete permanently
            </AukButton>
          </>
        }
      >
        <p>This removes the account and everything in it. It cannot be undone.</p>
      </AukDialog>
    </div>
  );
}
