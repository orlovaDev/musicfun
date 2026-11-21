import { useFetchPlaylistsQuery } from "@/features/playlists/api/playlistsApi.ts"
import s from "./PlaylistsPage.module.css"
import { CreatePlaylistForm } from "@/features/playlists/ui/PlaylistsPage/CreatePlaylistForm/CreatePlaylistForm.tsx"
import { type ChangeEvent, useState } from "react"
import { useDebounceValue } from "@/common/hooks"
import { Pagination } from "@/common/components"
import { PlaylistsList } from "@/features/playlists/ui/PlaylistsPage/PlaylistsList/PlaylistsList.tsx"

export const PlaylistsPage = () => {
  const [search, setSearch] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(8)

  const debounceSearch = useDebounceValue(search)
  const { data, isLoading } = useFetchPlaylistsQuery(
    { search: debounceSearch, pageNumber: currentPage, pageSize },
    // { refetchOnFocus: true, refetchOnReconnect: true }, // pollingInterval: 3000, skipPollingIfUnfocused: true
  )

  // useEffect(() => {
  //   if (!error) return
  //   if ("status" in error) {
  //     // FetchBaseQueryError
  //     const errMsg = "error" in error ? error.error : (error.data as { error: string }).error
  //     toast(errMsg, { type: "error", theme: "colored" })
  //   } else {
  //     // SerializedError
  //     toast(error.message || "Some error occurred", { type: "error", theme: "colored" })
  //   }
  // }, [error])

  const changePageSizeHandler = (size: number) => {
    setCurrentPage(1)
    setPageSize(size)
  }

  const searchPlaylistHandler = (e: ChangeEvent<HTMLInputElement>) => {
    setSearch(e.currentTarget.value)
    setCurrentPage(1)
  }

  if (isLoading) return <h1>Skeleton loader...</h1>

  return (
    <div className={s.container}>
      <h1>Playlists page</h1>
      <CreatePlaylistForm onPlaylistCreated={() => setCurrentPage(1)} />
      <input type="search" placeholder={"Search playlist by title"} onChange={searchPlaylistHandler} />
      <PlaylistsList playlists={data?.data || []} isPlaylistsLoading={isLoading} />
      <Pagination
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        pagesCount={data?.meta.pagesCount || 1}
        pageSize={pageSize}
        changePageSize={changePageSizeHandler}
      />
    </div>
  )
}
