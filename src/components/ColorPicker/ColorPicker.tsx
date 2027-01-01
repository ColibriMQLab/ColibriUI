import React, { cloneElement, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import { Button } from "../Button";
import { Dropdown } from "../Dropdown";
import { CustomColorModal } from "./components/CustomColorModal";
import { Palette } from "./components/Palette";
import { useKeyboardClick } from "./hooks/useKeyboardClick";
import { COLOR_PICKER_PRESETS, DEFAULT_LABELS } from "./presets";
import { normalizeHex } from "./utils/color";
import styles from "./ColorPicker.module.scss";
import type {
  KeyboardEventHandler,
  MouseEvent,
  MouseEventHandler,
  ReactElement,
} from "react";
import type { ColorPickerPreset, ColorPickerProps } from "./index.props";

interface TriggerProps {
  onClick?: MouseEventHandler<HTMLElement>;
  onKeyDown?: KeyboardEventHandler<HTMLElement>;
  onKeyUp?: KeyboardEventHandler<HTMLElement>;
  tabIndex?: number;
  "aria-haspopup"?: "dialog";
}

const normalizePresets = (presets: ColorPickerPreset[]) =>
  presets.flatMap((preset) => {
    const value = normalizeHex(preset.value);

    return value ? [{ ...preset, value }] : [];
  });

export const ColorPicker = ({
  value,
  onChange,
  presets = COLOR_PICKER_PRESETS,
  columns = 6,
  disabled,
  showPalette = true,
  placement = "bottom-start",
  zIndex,
  labels: labelsProp,
  children,
  "data-testid": testId,
}: ColorPickerProps) => {
  const [isOpen, setOpen] = useState(false);
  const [isCustomOpen, setCustomOpen] = useState(false);
  const rootRef = useRef<HTMLSpanElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  // The palette goes away together with the dropdown: without the reset it would
  // open by itself when `showPalette` is turned on again.
  if (!showPalette && isOpen) setOpen(false);

  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const current = value ? normalizeHex(value) : null;
  const normalizedPresets = useMemo(() => normalizePresets(presets), [presets]);

  const focusTrigger = () => {
    const trigger = rootRef.current?.firstElementChild;

    if (trigger instanceof HTMLElement) trigger.focus();
  };

  // Selection, "+" and Escape remove the focused swatch together with the
  // dropdown: return focus to the trigger. The custom color dialog then
  // restores focus to the trigger as well.
  const closeDropdown = () => {
    if (overlayRef.current?.contains(document.activeElement)) focusTrigger();

    setOpen(false);
  };

  const handleVisibleChange = (visible: boolean) => {
    if (visible) setOpen(true);
    else closeDropdown();
  };

  const handleSelect = (hex: string) => {
    closeDropdown();
    onChange(hex);
  };

  const handleAddClick = () => {
    closeDropdown();
    setCustomOpen(true);
  };

  const handleSave = (hex: string) => {
    setCustomOpen(false);
    onChange(hex);
  };

  const trigger: ReactElement<TriggerProps> = (children as
    | ReactElement<TriggerProps>
    | undefined) ?? (
    <Button
      variant="outline"
      className={clsx({ [styles.trigger_empty]: !current })}
      disabled={disabled}
      aria-label={labels.trigger}
      icon={
        <span
          className={clsx(styles.dot, { [styles.dot_hidden]: !current })}
          style={current ? { backgroundColor: current } : undefined}
        />
      }
    />
  );

  const keyboardHandlers = useKeyboardClick(trigger.props);

  const handleTriggerClick = (event: MouseEvent<HTMLElement>) => {
    trigger.props.onClick?.(event);
    if (disabled) return;

    // Safari does not focus a clicked button, and the dialog returns focus to
    // the element that had it on opening.
    focusTrigger();
    setCustomOpen(true);
  };

  return (
    <span ref={rootRef} className={styles.root} data-testid={testId}>
      {showPalette ? (
        <Dropdown
          trigger={["click"]}
          visible={isOpen}
          onVisibleChange={handleVisibleChange}
          preventAutoClose
          disabled={disabled}
          placement={placement}
          zIndex={zIndex}
          overlay={
            <div ref={overlayRef}>
              <Palette
                presets={normalizedPresets}
                value={current}
                columns={columns}
                labels={labels}
                onSelect={handleSelect}
                onAddClick={handleAddClick}
                onTabOut={closeDropdown}
              />
            </div>
          }
        >
          {trigger}
        </Dropdown>
      ) : (
        cloneElement(trigger, {
          ...keyboardHandlers,
          onClick: handleTriggerClick,
          tabIndex: trigger.props.tabIndex ?? 0,
          "aria-haspopup": "dialog",
        })
      )}
      {isCustomOpen && (
        <CustomColorModal
          initialColor={current ?? normalizedPresets[0]?.value ?? "#000000"}
          labels={labels}
          onSave={handleSave}
          onClose={() => setCustomOpen(false)}
        />
      )}
    </span>
  );
};
