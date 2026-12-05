import type {
  CreatePlaylistArgs,
  FetchPlaylistsArgs,
  PlaylistCreatedEvent,
  PlaylistUpdatedEvent,
  UpdatePlaylistArgs,
} from "@/features/playlists/api/playlistsApi.types.ts"
import { baseApi } from "@/app/api/baseApi.ts"
import type { Images } from "@/common/types"
import { playlistCreateResponseSchema, playlistsResponseSchema } from "@/features/playlists/model/playlists.schemas.ts"
import { withZodCatch } from "@/common/utils"
import { imagesSchema } from "@/common/schemas"
import { subscribeToEvent } from "@/common/socket/subscribeToEvent.ts"
import { SOCKET_EVENTS } from "@/common/constants"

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
        ...withZodCatch(playlistsResponseSchema),
        keepUnusedDataFor: 0, // 👈 очистка сразу после размонтирования
        onCacheEntryAdded: async (_arg, { updateCachedData, cacheDataLoaded, cacheEntryRemoved }) => {
          // Ждем разрешения начального запроса перед продолжением
          await cacheDataLoaded

          const unsubscribes = [
            subscribeToEvent<PlaylistCreatedEvent>(SOCKET_EVENTS.PLAYLIST_CREATED, (msg) => {
              const newPlaylist = msg.payload.data
              updateCachedData((state) => {
                state.data.pop()
                state.data.unshift(newPlaylist)
                state.meta.totalCount = state.meta.totalCount + 1
                state.meta.pagesCount = Math.ceil(state.meta.totalCount / state.meta.pageSize)
              })
            }),
            subscribeToEvent<PlaylistUpdatedEvent>(SOCKET_EVENTS.PLAYLIST_UPDATED, (msg) => {
              const newPlaylist = msg.payload.data
              updateCachedData((state) => {
                const index = state.data.findIndex((playlist) => playlist.id === newPlaylist.id)
                if (index !== -1) {
                  state.data[index] = { ...state.data[index], ...newPlaylist }
                }
              })
            }),
          ]

          // CacheEntryRemoved разрешится, когда подписка на кеш больше не активна
          await cacheEntryRemoved
          unsubscribes.forEach((unsubscribe) => unsubscribe())
        },
        providesTags: ["Playlist"],
      }),
      createPlaylist: build.mutation({
        query: (body: CreatePlaylistArgs) => ({ method: "POST", url: "playlists", body }),
        ...withZodCatch(playlistCreateResponseSchema),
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
      uploadPlaylistCover: build.mutation<Images, { playlistId: string; file: File }>({
        query: ({ playlistId, file }) => {
          const formData = new FormData()
          formData.append("file", file)
          return { method: "POST", url: `playlists/${playlistId}/images/main`, body: formData }
        },
        ...withZodCatch(imagesSchema),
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
