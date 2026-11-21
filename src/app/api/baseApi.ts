import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react"
import { toast } from "react-toastify"
import { isErrorWithDetailArray, isErrorWithProperty } from "@/common/utils"

export const baseApi = createApi({
  reducerPath: "baseApi",
  tagTypes: ["Playlist"],
  baseQuery: async (args, api, extraOptions) => {
    // await new Promise((resolve) => setTimeout(resolve, 2000))

    const result = await fetchBaseQuery({
      baseUrl: import.meta.env.VITE_BASE_URL,
      headers: {
        "API-KEY": import.meta.env.VITE_API_KEY,
      },
      prepareHeaders: (headers) => {
        headers.set("Authorization", `Bearer ${import.meta.env.VITE_ACCESS_TOKEN}`)
        return headers
      },
    })(args, api, extraOptions)

    if (result.error) {
      switch (result.error.status) {
        case "FETCH_ERROR":
        case "PARSING_ERROR":
        case "CUSTOM_ERROR":
        case "TIMEOUT_ERROR":
          toast(result.error.error, { type: "error", theme: "colored" })
          break

        case 404:
          if (isErrorWithDetailArray(result.error.data)) {
            toast(result.error.data.errors[0].detail, { type: "error", theme: "colored" })
          } else if (isErrorWithProperty(result.error.data, "error")) {
            toast(result.error.data.error, { type: "error", theme: "colored" })
          } else {
            toast(result.error.data ? JSON.stringify(result.error.data) : "Not Found (404)", {
              type: "error",
              theme: "colored",
            })
          }
          break

        case 401:
        case 400:
        case 403:
        case 429:
          if (isErrorWithDetailArray(result.error.data)) {
            toast(result.error.data.errors[0].detail, { type: "error", theme: "colored" })
          } else if (isErrorWithProperty(result.error.data, "message")) {
            toast(result.error.data.message, { type: "error", theme: "colored" })
          } else {
            toast(result.error.data ? JSON.stringify(result.error.data) : `Error ${result.error.status}`, {
              type: "error",
              theme: "colored",
            })
          }
          break

        default:
          toast("Some error occurred", { type: "error", theme: "colored" })
      }
    }

    return result
  },
  // keepUnusedDataFor: 10,
  // refetchOnFocus: true,
  // refetchOnReconnect: true,
  endpoints: () => ({}),
})
