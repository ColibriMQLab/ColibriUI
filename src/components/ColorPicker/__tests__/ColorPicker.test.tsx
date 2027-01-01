import React, { useState } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { Modal } from "../../Modal";
import { ColorPicker } from "..";
import type { ColorPickerLabels, ColorPickerProps } from "..";

const presets = [
  { value: "#D81B60", label: "Cherry blossom" },
  { value: "#0b8043", label: "Basil" },
  { value: "#fff", label: "White" },
];

const renderPicker = (props: Partial<ColorPickerProps> = {}) => {
  const onChange = jest.fn();
  render(<ColorPicker presets={presets} onChange={onChange} {...props} />);

  return {
    onChange,
    trigger: screen.getByRole("button", { name: "Choose color" }),
  };
};

const openCustom = (trigger: HTMLElement) => {
  fireEvent.click(trigger);
  fireEvent.click(screen.getByRole("menuitem", { name: "Add custom color" }));

  return screen.getByRole("dialog");
};

describe("<ColorPicker />", () => {
  it("opens the preset grid on trigger click and focuses the selected swatch", () => {
    const { trigger } = renderPicker({ value: "#0b8043" });

    fireEvent.click(trigger);

    const basil = screen.getByRole("menuitemradio", { name: "Basil" });
    expect(screen.getByRole("group", { name: "Colors" })).toBeInTheDocument();
    expect(basil).toHaveAttribute("aria-checked", "true");
    expect(basil).toHaveFocus();
    expect(
      screen.getByRole("menuitemradio", { name: "Cherry blossom" }),
    ).toHaveAttribute("aria-checked", "false");
  });

  it("matches the value against presets case-insensitively", () => {
    const { trigger } = renderPicker({ value: "#d81b60" });

    fireEvent.click(trigger);

    expect(
      screen.getByRole("menuitemradio", { name: "Cherry blossom" }),
    ).toHaveAttribute("aria-checked", "true");
  });

  it("calls onChange with a normalized color, closes and returns focus to the trigger", () => {
    const { onChange, trigger } = renderPicker();

    fireEvent.click(trigger);
    const swatch = screen.getByRole("menuitemradio", { name: "White" });
    swatch.focus();
    fireEvent.click(swatch);

    expect(onChange).toHaveBeenCalledWith("#ffffff");
    expect(
      screen.queryByRole("group", { name: "Colors" }),
    ).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("moves focus across the grid with arrow keys", () => {
    const { trigger } = renderPicker({ columns: 2 });

    fireEvent.click(trigger);
    const first = screen.getByRole("menuitemradio", { name: "Cherry blossom" });
    expect(first).toHaveFocus();

    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(screen.getByRole("menuitemradio", { name: "Basil" })).toHaveFocus();

    fireEvent.keyDown(document.activeElement as Element, { key: "ArrowDown" });
    expect(
      screen.getByRole("menuitem", { name: "Add custom color" }),
    ).toHaveFocus();

    fireEvent.keyDown(document.activeElement as Element, { key: "Home" });
    expect(first).toHaveFocus();

    fireEvent.keyDown(first, { key: "ArrowUp" });
    expect(first).toHaveFocus();
  });

  it("focuses the add button when there are no colors", () => {
    const { trigger } = renderPicker({
      presets: [{ value: "nope", label: "Invalid" }],
    });

    fireEvent.click(trigger);

    expect(
      screen.getByRole("menuitem", { name: "Add custom color" }),
    ).toHaveFocus();
  });

  const renderInModal = (after?: React.ReactNode) => {
    render(
      <Modal onClose={jest.fn()}>
        <Modal.Body>
          <ColorPicker presets={presets} onChange={jest.fn()} />
          {after}
        </Modal.Body>
      </Modal>,
    );
    const trigger = screen.getByRole("button", { name: "Choose color" });

    fireEvent.click(trigger);
    fireEvent.keyDown(
      screen.getByRole("menuitemradio", { name: "Cherry blossom" }),
      { key: "Tab" },
    );
    expect(
      screen.queryByRole("group", { name: "Colors" }),
    ).not.toBeInTheDocument();

    return trigger;
  };

  it("closes on Tab and continues from the trigger inside a parent modal", () => {
    // The browser then moves focus from the trigger to the next element.
    const trigger = renderInModal(<button type="button">After</button>);

    expect(trigger).toHaveFocus();
  });

  it("lets the parent modal wrap Tab when the trigger is its last item", () => {
    renderInModal();

    expect(screen.getByRole("button", { name: "Close modal" })).toHaveFocus();
  });

  it("shows a custom value as an extra selected swatch", () => {
    const { trigger } = renderPicker({ value: "#123456" });

    fireEvent.click(trigger);

    expect(
      screen.getByRole("menuitemradio", { name: "#123456" }),
    ).toHaveAttribute("aria-checked", "true");
  });

  it("opens the custom color dialog with the current color", () => {
    const { trigger } = renderPicker({ value: "#d81b60" });

    const dialog = openCustom(trigger);

    expect(dialog).toHaveAccessibleName("Choose custom color");
    expect(screen.getByLabelText("Hex")).toHaveValue("#d81b60");
    expect(
      screen.queryByRole("group", { name: "Colors" }),
    ).not.toBeInTheDocument();
  });

  it("saves a typed HEX color", () => {
    const { onChange, trigger } = renderPicker({ value: "#d81b60" });

    openCustom(trigger);
    const hex = screen.getByLabelText("Hex");
    fireEvent.focus(hex);
    fireEvent.change(hex, { target: { value: "#00FF00" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(onChange).toHaveBeenCalledWith("#00ff00");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("applies a short HEX on blur and reverts invalid input", () => {
    const { trigger } = renderPicker({ value: "#d81b60" });

    openCustom(trigger);
    const hex = screen.getByLabelText("Hex");

    fireEvent.focus(hex);
    fireEvent.change(hex, { target: { value: "#abc" } });
    fireEvent.blur(hex);
    expect(hex).toHaveValue("#aabbcc");

    fireEvent.focus(hex);
    fireEvent.change(hex, { target: { value: "zzz" } });
    expect(hex).toHaveAttribute("aria-invalid", "true");
    fireEvent.blur(hex);
    expect(hex).toHaveValue("#aabbcc");
  });

  it("applies a short HEX on Enter and keeps focus in the field", () => {
    const { trigger } = renderPicker({ value: "#d81b60" });

    openCustom(trigger);
    const hex = screen.getByLabelText("Hex");
    hex.focus();
    fireEvent.change(hex, { target: { value: "#abc" } });
    fireEvent.keyDown(hex, { key: "Enter" });

    expect(hex).toHaveValue("#aabbcc");
    expect(hex).toHaveFocus();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("changes the color with the keyboard on the sliders", () => {
    const { onChange, trigger } = renderPicker({ value: "#ff0000" });

    openCustom(trigger);
    fireEvent.keyDown(screen.getByRole("slider", { name: "Hue" }), {
      key: "ArrowRight",
      shiftKey: true,
    });
    expect(screen.getByLabelText("Hex")).toHaveValue("#ff2a00");

    fireEvent.keyDown(
      screen.getByRole("slider", { name: "Saturation and brightness" }),
      { key: "ArrowDown", shiftKey: true },
    );
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(onChange).toHaveBeenCalledWith("#e62600");
  });

  it("keeps the hue when brightness goes to zero", () => {
    const { trigger } = renderPicker({ value: "#0000ff" });

    openCustom(trigger);
    const hex = screen.getByLabelText("Hex");
    fireEvent.focus(hex);
    fireEvent.change(hex, { target: { value: "#000000" } });

    expect(screen.getByRole("slider", { name: "Hue" })).toHaveAttribute(
      "aria-valuenow",
      "240",
    );
  });

  it("discards the draft on Cancel", () => {
    const { onChange, trigger } = renderPicker({ value: "#d81b60" });

    openCustom(trigger);
    fireEvent.keyDown(screen.getByRole("slider", { name: "Hue" }), {
      key: "Home",
    });
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(onChange).not.toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("picks a color with the eye dropper when supported", async () => {
    const open = jest.fn().mockResolvedValue({ sRGBHex: "rgb(1, 2, 3)" });
    Object.defineProperty(window, "EyeDropper", {
      configurable: true,
      value: jest.fn(() => ({ open })),
    });

    try {
      const { onChange, trigger } = renderPicker({ value: "#d81b60" });

      openCustom(trigger);
      await act(async () => {
        fireEvent.click(
          screen.getByRole("button", { name: "Pick a color from the screen" }),
        );
      });
      fireEvent.click(screen.getByRole("button", { name: "Save" }));

      expect(onChange).toHaveBeenCalledWith("#010203");
    } finally {
      delete (window as { EyeDropper?: unknown }).EyeDropper;
    }
  });

  it("hides the eye dropper when the browser does not support it", () => {
    const { trigger } = renderPicker();

    openCustom(trigger);

    expect(
      screen.queryByRole("button", { name: "Pick a color from the screen" }),
    ).not.toBeInTheDocument();
  });

  it("uses a custom trigger and labels", () => {
    const onChange = jest.fn();
    render(
      <ColorPicker
        presets={presets}
        onChange={onChange}
        labels={{ addCustom: "More colors", save: "Apply" }}
      >
        <button type="button">Options</button>
      </ColorPicker>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Options" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "More colors" }));
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));

    expect(onChange).toHaveBeenCalledWith("#d81b60");
  });

  it("does not open when disabled", () => {
    const { trigger } = renderPicker({ disabled: true });

    fireEvent.click(trigger);

    expect(
      screen.queryByRole("group", { name: "Colors" }),
    ).not.toBeInTheDocument();
  });

  it("works as a controlled component", () => {
    const Controlled = () => {
      const [color, setColor] = useState("#d81b60");

      return (
        <>
          <ColorPicker presets={presets} value={color} onChange={setColor} />
          <output>{color}</output>
        </>
      );
    };
    render(<Controlled />);

    fireEvent.click(screen.getByRole("button", { name: "Choose color" }));
    fireEvent.click(screen.getByRole("menuitemradio", { name: "Basil" }));

    expect(screen.getByRole("status")).toHaveTextContent("#0b8043");
  });

  it("has no axe violations in the dropdown and the dialog", async () => {
    const { trigger } = renderPicker({ value: "#d81b60" });

    fireEvent.click(trigger);
    expect(
      await axe(document.body, { rules: { region: { enabled: false } } }),
    ).toHaveNoViolations();

    fireEvent.click(screen.getByRole("menuitem", { name: "Add custom color" }));
    expect(
      await axe(document.body, { rules: { region: { enabled: false } } }),
    ).toHaveNoViolations();
  });

  it("names the dialog close button with the close label", () => {
    const { trigger } = renderPicker({ labels: { close: "Schließen" } });

    openCustom(trigger);

    expect(
      screen.getByRole("button", { name: "Schließen" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Close modal" }),
    ).not.toBeInTheDocument();
  });

  it("keeps the default close label for a full labels object without close", () => {
    // Type check: `close` was added later and must stay optional.
    const labels: ColorPickerLabels = {
      trigger: "Choose color",
      palette: "Colors",
      addCustom: "Add custom color",
      customTitle: "Title",
      customDescription: "Description",
      preview: "A",
      hex: "Hex",
      eyeDropper: "Eye dropper",
      saturation: "Saturation",
      hue: "Hue",
      cancel: "Cancel",
      save: "Save",
    };
    const { trigger } = renderPicker({ labels });

    openCustom(trigger);

    expect(
      screen.getByRole("button", { name: "Close modal" }),
    ).toBeInTheDocument();
  });
});

describe("<ColorPicker showPalette={false} />", () => {
  const expectNoPalette = () =>
    expect(
      screen.queryByRole("group", { name: "Colors" }),
    ).not.toBeInTheDocument();

  it("opens the custom color dialog on click, without the palette", async () => {
    const user = userEvent.setup();
    const { trigger } = renderPicker({ showPalette: false, value: "#0B8043" });

    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    await user.click(trigger);

    expect(screen.getByRole("dialog")).toHaveAccessibleName(
      "Choose custom color",
    );
    expect(screen.getByLabelText("Hex")).toHaveValue("#0b8043");
    expectNoPalette();
  });

  it.each(["{Enter}", " "])("opens the dialog with key '%s'", async (key) => {
    const user = userEvent.setup();
    renderPicker({ showPalette: false });

    await user.tab();
    await user.keyboard(key);

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expectNoPalette();
  });

  it("starts from the first preset without a value", () => {
    const { trigger } = renderPicker({ showPalette: false });

    fireEvent.click(trigger);

    expect(screen.getByLabelText("Hex")).toHaveValue("#d81b60");
  });

  it("calls onChange only on Save and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    const { onChange, trigger } = renderPicker({ showPalette: false });

    await user.click(trigger);
    const hex = screen.getByLabelText("Hex");
    await user.clear(hex);
    await user.type(hex, "#00ff00");
    expect(onChange).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("#00ff00");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it.each(["Cancel", "Close modal", "Escape"])(
    "discards the draft on %s and returns focus to the trigger",
    async (way) => {
      const user = userEvent.setup();
      const { onChange, trigger } = renderPicker({
        showPalette: false,
        value: "#d81b60",
      });

      await user.click(trigger);
      fireEvent.keyDown(screen.getByRole("slider", { name: "Hue" }), {
        key: "Home",
      });
      if (way === "Escape") await user.keyboard("{Escape}");
      else await user.click(screen.getByRole("button", { name: way }));

      expect(onChange).not.toHaveBeenCalled();
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(trigger).toHaveFocus();
    },
  );

  it("keeps onClick and ref of a custom trigger and returns focus to it", () => {
    const onClick = jest.fn();
    const ref = React.createRef<HTMLButtonElement>();
    render(
      <ColorPicker showPalette={false} presets={presets} onChange={jest.fn()}>
        <button type="button" ref={ref} onClick={onClick}>
          Options
        </button>
      </ColorPicker>,
    );
    const trigger = screen.getByRole("button", { name: "Options" });

    expect(ref.current).toBe(trigger);
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");

    // fireEvent does not focus the button, like a click in Safari.
    fireEvent.click(trigger);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onClick.mock.calls[0][0]).toHaveProperty("type", "click");

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(trigger).toHaveFocus();
    expect(ref.current).toBe(trigger);
  });

  it("does not open when disabled", () => {
    const { trigger } = renderPicker({ showPalette: false, disabled: true });

    fireEvent.click(trigger);

    expect(trigger).toBeDisabled();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("does not open from a custom trigger when disabled", () => {
    render(
      <ColorPicker showPalette={false} disabled onChange={jest.fn()}>
        <button type="button">Options</button>
      </ColorPicker>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Options" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  describe("with a non-native trigger", () => {
    const renderSpan = (
      spanProps: React.HTMLAttributes<HTMLSpanElement> = {},
      props: Partial<ColorPickerProps> = {},
    ) =>
      render(
        <ColorPicker
          showPalette={false}
          presets={presets}
          onChange={jest.fn()}
          {...props}
        >
          <span role="button" {...spanProps}>
            Options
          </span>
        </ColorPicker>,
      );

    it.each(["{Enter}", " "])(
      "is in the Tab order and opens the dialog with key '%s'",
      async (key) => {
        const user = userEvent.setup();
        const onClick = jest.fn();
        renderSpan({ onClick });
        const trigger = screen.getByRole("button", { name: "Options" });

        await user.tab();
        expect(trigger).toHaveFocus();
        await user.keyboard(key);

        expect(screen.getByRole("dialog")).toBeInTheDocument();
        expect(onClick).toHaveBeenCalledTimes(1);

        await user.keyboard("{Escape}");
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        expect(trigger).toHaveFocus();
      },
    );

    it("keeps its own tabIndex and key handlers, which can cancel opening", async () => {
      const user = userEvent.setup();
      const onKeyDown = jest.fn((event: React.KeyboardEvent) =>
        event.preventDefault(),
      );
      const onKeyUp = jest.fn();
      renderSpan({ tabIndex: -1, onKeyDown, onKeyUp });
      const trigger = screen.getByRole("button", { name: "Options" });

      expect(trigger).toHaveAttribute("tabindex", "-1");
      act(() => trigger.focus());
      await user.keyboard("{Enter} ");

      expect(onKeyDown).toHaveBeenCalledTimes(2);
      expect(onKeyUp).toHaveBeenCalledTimes(2);
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("does not open with the keyboard when disabled", async () => {
      const user = userEvent.setup();
      renderSpan({}, { disabled: true });

      await user.tab();
      await user.keyboard("{Enter} ");

      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("calls onClick of a native trigger once per key press", async () => {
    const user = userEvent.setup();
    const onClick = jest.fn();
    render(
      <ColorPicker showPalette={false} disabled onChange={jest.fn()}>
        <button type="button" onClick={onClick}>
          Options
        </button>
      </ColorPicker>,
    );

    await user.tab();
    await user.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(1);
    await user.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("does not reopen the palette when showPalette is turned off and on", async () => {
    const user = userEvent.setup();
    const picker = (showPalette: boolean) => (
      <ColorPicker
        presets={presets}
        onChange={jest.fn()}
        showPalette={showPalette}
      />
    );
    const { rerender } = render(picker(true));
    const getTrigger = () =>
      screen.getByRole("button", { name: "Choose color" });

    await user.click(getTrigger());
    expect(screen.getByRole("group", { name: "Colors" })).toBeInTheDocument();

    rerender(picker(false));
    expectNoPalette();
    await user.click(getTrigger());
    await user.click(screen.getByRole("button", { name: "Cancel" }));

    rerender(picker(true));
    expectNoPalette();

    await user.click(getTrigger());
    expect(screen.getByRole("group", { name: "Colors" })).toBeInTheDocument();
  });

  it("closes only the color dialog on Escape inside another modal", async () => {
    const user = userEvent.setup();
    const onOuterClose = jest.fn();
    render(
      <Modal title="Outer" onClose={onOuterClose}>
        <ColorPicker
          showPalette={false}
          presets={presets}
          onChange={jest.fn()}
        />
      </Modal>,
    );
    const trigger = screen.getByRole("button", { name: "Choose color" });

    await user.click(trigger);
    expect(screen.getAllByRole("dialog")).toHaveLength(2);
    await user.keyboard("{Escape}");

    expect(onOuterClose).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toHaveAccessibleName("Outer");
    expect(trigger).toHaveFocus();

    await user.keyboard("{Escape}");
    expect(onOuterClose).toHaveBeenCalledTimes(1);
  });

  it("has no axe violations", async () => {
    const { trigger } = renderPicker({ showPalette: false });

    fireEvent.click(trigger);

    expect(
      await axe(document.body, { rules: { region: { enabled: false } } }),
    ).toHaveNoViolations();
  });
});
