import { baseApi } from "@/app/api/baseApi.ts"
import type { LoginArgs } from "@/features/auth/api/authApi.types"
import { AUTH_KEYS } from "@/common/constants"
import { withZodCatch } from "@/common/utils"
import { loginResponseSchema, meResponseSchema } from "@/features/auth/model/auth.schemas"

export const authApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getMe: build.query({
      query: () => `auth/me`,
      ...withZodCatch(meResponseSchema),
      providesTags: ["Auth"],
    }),
    login: build.mutation({
      query: (payload: LoginArgs) => {
        return {
          url: `auth/login`,
          method: "post",
          body: { ...payload, rememberMe: true, accessTokenTTL: "2h" },
        }
      },
      ...withZodCatch(loginResponseSchema),
      onQueryStarted: async (_args, { dispatch, queryFulfilled }) => {
        const { data } = await queryFulfilled
        localStorage.setItem(AUTH_KEYS.accessToken, data.accessToken)
        localStorage.setItem(AUTH_KEYS.refreshToken, data.refreshToken)
        dispatch(authApi.util.invalidateTags(["Auth"]))
      },
    }),
    logout: build.mutation<void, void>({
      query: () => {
        const refreshToken = localStorage.getItem(AUTH_KEYS.refreshToken)
        return { url: `auth/logout`, method: "post", body: { refreshToken } }
      },
      onQueryStarted: async (_args, { dispatch, queryFulfilled }) => {
        await queryFulfilled
        localStorage.removeItem(AUTH_KEYS.accessToken)
        localStorage.removeItem(AUTH_KEYS.refreshToken)
        dispatch(baseApi.util.resetApiState())
      },
    }),
  }),
})

export const { useGetMeQuery, useLoginMutation, useLogoutMutation } = authApi
