import mongoose from "mongoose"
import { LinkType } from "@/constants/enums"

export interface Link {
    _id: string
    userId: mongoose.Types.ObjectId
    title: string
    url?: string
    description?: string
    icon: string
    order: number
    isActive: boolean

    type: LinkType
    thumbnail?: string
    clickCount: number
    scheduledStart?: Date
    scheduledEnd?: Date
    isArchived: boolean
    isFlagged: boolean
}