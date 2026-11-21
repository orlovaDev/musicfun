// export function isErrorWithDetailArray(error: unknown): error is { errors: { detail: string }[] } {
//   return (
//     typeof error === "object" &&
//     error !== null &&
//     "errors" in error &&
//     Array.isArray((error as any).errors) &&
//     (error as any).errors.length > 0 &&
//     typeof (error as any).errors[0].detail === "string"
//   )
// }

export function isErrorWithDetailArray(error: unknown): error is { errors: { detail: string }[] } {
  return (
    typeof error === "object" &&
    error !== null &&
    "errors" in error &&
    Array.isArray(error.errors) &&
    error.errors.length > 0 &&
    typeof error.errors[0] === "object" &&
    error.errors[0] !== null &&
    "detail" in error.errors[0] &&
    typeof error.errors[0].detail === "string"
  )
}
