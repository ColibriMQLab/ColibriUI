import type { PropsWithChildren, ReactNode } from "react";
import type { TestIdProps } from "../helpers/testId";

export type AccordionProps = PropsWithChildren<
  TestIdProps & {
    /** Heading of the section. Its text is the accessible name of the button. */
    title: ReactNode;
    className?: string;
    boldTitle?: boolean;
    tabIndex?: number;
    /** Initial expanded state. Defaults to `false`. */
    defaultOpen?: boolean;
  }
>;
