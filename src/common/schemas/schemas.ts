import * as z from "zod"
import { CurrentUserReaction } from "@/common/enums"

export const tagSchema = z.object({
  id: z.string(),
  name: z.string(),
})

export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
})

export const coverSchema = z.object({
  type: z.literal(["original", "medium", "thumbnail"]),
  width: z.int().nonnegative(),
  height: z.int().nonnegative(),
  fileSize: z.int().nonnegative(),
  url: z.url(),
  // url: z.string()
})

export const imagesSchema = z.object({
  main: z.array(coverSchema),
})

export const currentUserReactionSchema = z.enum(CurrentUserReaction)
