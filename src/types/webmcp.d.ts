// Declarative WebMCP attributes (github.com/webmachinelearning/webmcp,
// declarative-api-explainer.md). React passes unknown lowercase attributes
// through to the DOM; this only teaches TypeScript about them.
/* eslint-disable @typescript-eslint/no-unused-vars -- T must match React's own declarations */
import "react";

declare module "react" {
  interface FormHTMLAttributes<T> {
    toolname?: string;
    tooldescription?: string;
    toolautosubmit?: boolean;
  }
  interface InputHTMLAttributes<T> {
    toolparamdescription?: string;
  }
  interface SelectHTMLAttributes<T> {
    toolparamdescription?: string;
  }
  interface TextareaHTMLAttributes<T> {
    toolparamdescription?: string;
  }
}
