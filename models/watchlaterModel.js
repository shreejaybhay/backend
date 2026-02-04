import mongoose from "mongoose";

const watchLaterSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        tmdbId: {
            type: Number,
            required: true
        },

        mediaType: {
            type: String,
            enum: ["movie", "tv"],
            required: true
        }
    },
    {
        timestamps: true
    }
);

// Prevent duplicate saves
watchLaterSchema.index(
    { userId: 1, tmdbId: 1, mediaType: 1 },
    { unique: true }
);

export const WatchLater = mongoose.model("WatchLater", watchLaterSchema);
