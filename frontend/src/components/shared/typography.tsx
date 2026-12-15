import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";

import { typographyClasses } from '@/lib/typography';

export function PageTitle({
  className,
  ...props
}: ComponentPropsWithoutRef<"h1">) {
  return (
    <h1
      {...props}
      data-typography="page-title"
      className={cn(typographyClasses.pageTitle, "break-words", className)}
    />
  );
}

export function CardTitle({
  className,
  ...props
}: ComponentPropsWithoutRef<"h2">) {
  return (
    <h2
      {...props}
      data-typography="card-title"
      className={cn(typographyClasses.cardTitle, className)}
    />
  );
}

type DataLabelProps = ComponentPropsWithoutRef<"label"> & {
  as?: "dt" | "label" | "span";
};
export function DataLabel({
  as: Tag = "dt",
  className,
  ...props
}: DataLabelProps) {
  return (
    <Tag
      {...props}
      data-typography="label"
      className={cn(Tag === "label" ? typographyClasses.formLabel : typographyClasses.label, className)}
    />
  );
}

export function DataValue({
  className,
  ...props
}: ComponentPropsWithoutRef<"dd">) {
  return (
    <dd
      {...props}
      data-typography="value"
      className={cn(
        typographyClasses.value,
        "mt-1 min-w-0 break-words",
        className,
      )}
    />
  );
}

export function PageDescription({
  className,
  ...props
}: ComponentPropsWithoutRef<"p">) {
  return (
    <p
      {...props}
      data-typography="description"
      className={cn(typographyClasses.description, className)}
    />
  );
}
