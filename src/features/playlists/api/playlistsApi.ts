import type {
  CreatePlaylistArgs,
  FetchPlaylistsArgs,
  PlaylistData,
  UpdatePlaylistArgs,
} from "@/features/playlists/api/playlistsApi.types.ts"
import { baseApi } from "@/app/api/baseApi.ts"
import type { Images } from "@/common/types"
import { playlistsResponseSchema } from "@/features/playlists/model/playlists.schemas.ts"
import { errorToast } from "@/common/utils"

// `createApi` - функция из `RTK Query`, позволяющая создать объект `API`
// для взаимодействия с внешними `API` и управления состоянием приложения
export const playlistsApi = baseApi.injectEndpoints({
  // `reducerPath` - имя куда будут сохранены состояние и экшены для этого `API`

  // `endpoints` - метод, возвращающий объект с эндпоинтами для `API`, описанными
  // с помощью функций, которые будут вызываться при вызове соответствующих методов `API`
  // (например `get`, `post`, `put`, `patch`, `delete`)
  endpoints: (build) => {
    return {
      // Типизация аргументов (<возвращаемый тип, тип query аргументов (`QueryArg`)>)
      // `query` по умолчанию создает запрос `get` и указание метода необязательно
      fetchPlaylists: build.query({
        query: (params: FetchPlaylistsArgs) => {
          return { method: "GET", url: "playlists", params }
        },
        responseSchema: playlistsResponseSchema,
        catchSchemaFailure: (err) => {
          errorToast("Zod error. Details in the console", err.issues)
          return { status: "CUSTOM_ERROR", error: "Schema validation failed" }
        },
        providesTags: ["Playlist"],
      }),
      createPlaylist: build.mutation<{ data: PlaylistData }, CreatePlaylistArgs>({
        query: (body) => ({ method: "POST", url: "playlists", body }),
        invalidatesTags: ["Playlist"],
      }),
      deletePlaylist: build.mutation<void, string>({
        query: (playlistId) => ({ method: "DELETE", url: `playlists/${playlistId}` }),
        invalidatesTags: ["Playlist"],
      }),

      updatePlaylist: build.mutation<void, { playlistId: string; body: UpdatePlaylistArgs }>({
        query: ({ playlistId, body }) => ({ url: `playlists/${playlistId}`, method: "PUT", body }),
        onQueryStarted: async ({ playlistId, body }, { dispatch, queryFulfilled, getState }) => {
          const args = playlistsApi.util.selectInvalidatedBy(getState(), [{ type: "Playlist" }])

          const patchResults = args.map(({ originalArgs }) =>
            dispatch(
              playlistsApi.util.updateQueryData("fetchPlaylists", originalArgs, (state) => {
                const index = state.data.findIndex((playlist) => playlist.id === playlistId)
                if (index !== -1) {
                  state.data[index].attributes = {
                    ...state.data[index].attributes,
                    ...body.data.attributes,
                  }
                }
              }),
            ),
          )

          try {
            await queryFulfilled
          } catch {
            patchResults.forEach((patchResult) => patchResult.undo())
          }
        },
      }),

      // updatePlaylist: build.mutation<void, { playlistId: string; body: UpdatePlaylistArgs }>({
      //   query: ({ playlistId, body }) => ({ url: `playlists/${playlistId}`, method: "PUT", body }),
      //   async onQueryStarted({ playlistId, body }, { dispatch, queryFulfilled, getState }) {
      //     const args = playlistsApi.util.selectCachedArgsForQuery(getState(), "fetchPlaylists")
      //
      //     const patchResults = args.map((arg) =>
      //       dispatch(
      //         playlistsApi.util.updateQueryData("fetchPlaylists", arg, (state) => {
      //           const index = state.data.findIndex((playlist) => playlist.id === playlistId)
      //           if (index !== -1) {
      //             state.data[index].attributes = {
      //               ...state.data[index].attributes,
      //               ...body.data.attributes,
      //             }
      //           }
      //         }),
      //       ),
      //     )
      //
      //     try {
      //       await queryFulfilled
      //     } catch {
      //       patchResults.forEach((patchResult) => {
      //         patchResult.undo()
      //       })
      //     }
      //   },
      // }),

      uploadPlaylistCover: build.mutation<Images, { playlistId: string; file: File }>({
        query: ({ playlistId, file }) => {
          const formData = new FormData()
          formData.append("file", file)
          return { method: "POST", url: `playlists/${playlistId}/images/main`, body: formData }
        },
        invalidatesTags: ["Playlist"],
      }),
      deletePlaylistCover: build.mutation<void, { playlistId: string }>({
        query: ({ playlistId }) => ({ method: "DELETE", url: `playlists/${playlistId}/images/main` }),
        invalidatesTags: ["Playlist"],
      }),
    }
  },
})

// `createApi` создает объект `API`, который содержит все эндпоинты в виде хуков,
// определенные в свойстве `endpoints`
export const {
  useFetchPlaylistsQuery,
  useCreatePlaylistMutation,
  useDeletePlaylistMutation,
  useUpdatePlaylistMutation,
  useUploadPlaylistCoverMutation,
  useDeletePlaylistCoverMutation,
} = playlistsApi
