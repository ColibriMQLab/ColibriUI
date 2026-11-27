import type { ReactNode } from "react";
import type { TestIdProps } from "../helpers/testId";

export type StatusTag = "span" | "div";

/** Status colours; a value, so `STATUS_TYPE.SUCCESS` and `"success"` both work. */
export const STATUS_TYPE = {
  SUCCESS: "success",
  FAILURE: "failure",
  INFO: "info",
  WARNING: "warning",
} as const;

export type StatusType = (typeof STATUS_TYPE)[keyof typeof STATUS_TYPE];

/** The former enum name as a type, for code that annotated with it. */
export type STATUS_TYPE = StatusType;

export type StatusProps = TestIdProps & {
  className?: string;
  indicator?: ReactNode;
  showIndicator?: boolean;
  tag?: StatusTag;
  type?: StatusType;
};
