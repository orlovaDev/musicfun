import type { FetchBaseQueryError } from "@reduxjs/toolkit/query"
import { errorToast, isErrorWithDetailArray, isErrorWithProperty, trimToMaxLength } from "@/common/utils"

export const handleErrors = (error: FetchBaseQueryError) => {
  if (error) {
    switch (error.status) {
      case "FETCH_ERROR":
      case "PARSING_ERROR":
      case "CUSTOM_ERROR":
      case "TIMEOUT_ERROR":
        errorToast(error.error, { type: "error", theme: "colored" })
        break

      case 404:
        if (isErrorWithDetailArray(error.data)) {
          errorToast(error.data.errors[0].detail, { type: "error", theme: "colored" })
        } else if (isErrorWithProperty(error.data, "error")) {
          errorToast(error.data.error, { type: "error", theme: "colored" })
        } else {
          errorToast(error.data ? JSON.stringify(error.data) : "Not Found (404)", {
            type: "error",
            theme: "colored",
          })
        }
        break

      case 400:
        if (isErrorWithDetailArray(error.data)) {
          const errorMessage = error.data.errors[0].detail
          if (errorMessage.includes("refreshToken")) return
          errorToast(trimToMaxLength(errorMessage))
        } else {
          errorToast(JSON.stringify(error.data))
        }
        break

      case 403:
      case 429:
        if (isErrorWithDetailArray(error.data)) {
          errorToast(trimToMaxLength(error.data.errors[0].detail), { type: "error", theme: "colored" })
        } else if (isErrorWithProperty(error.data, "message")) {
          errorToast(error.data.message, { type: "error", theme: "colored" })
        } else {
          errorToast(error.data ? JSON.stringify(error.data) : `Error ${error.status}`, {
            type: "error",
            theme: "colored",
          })
        }
        break
      default:
        if (error.status >= 500 && error.status < 600) {
          errorToast("Server error occurred. Please try again later.", { type: "error", theme: "colored" })
        } else {
          errorToast("Some error occurred", { type: "error", theme: "colored" })
        }
    }
  }
}
