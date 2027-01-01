import { useRef } from "react";
import type { KeyboardEvent, KeyboardEventHandler } from "react";

interface KeyboardHandlers {
  onKeyDown?: KeyboardEventHandler<HTMLElement>;
  onKeyUp?: KeyboardEventHandler<HTMLElement>;
}

// The browser handles Enter and Space on these elements itself.
const NATIVE_CONTROLS = "button, a[href], input, select, textarea, summary";

const isHandledElsewhere = ({
  defaultPrevented,
  target,
  currentTarget,
}: KeyboardEvent<HTMLElement>) =>
  defaultPrevented ||
  target !== currentTarget ||
  currentTarget.matches(NATIVE_CONTROLS);

/**
 * Makes a non-native trigger, for example `<span role="button">`, click like a
 * button: on Enter press and on Space release. Own handlers run first and can
 * cancel the click with `preventDefault`.
 */
export const useKeyboardClick = ({ onKeyDown, onKeyUp }: KeyboardHandlers) => {
  const isSpacePressed = useRef(false);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event);
    if (isHandledElsewhere(event)) return;

    if (event.key === "Enter") {
      // Otherwise the same press also clicks the element focused by the click.
      event.preventDefault();
      event.currentTarget.click();
    }

    if (event.key === " ") {
      // No page scroll.
      event.preventDefault();
      isSpacePressed.current = true;
    }
  };

  const handleKeyUp = (event: KeyboardEvent<HTMLElement>) => {
    onKeyUp?.(event);
    if (event.key !== " " || !isSpacePressed.current) return;

    isSpacePressed.current = false;
    if (!isHandledElsewhere(event)) event.currentTarget.click();
  };

  return { onKeyDown: handleKeyDown, onKeyUp: handleKeyUp };
};
