import { WatchLater } from "../models/watchlaterModel.js";

export const addToWatchLater = async (req, res) => {
    try {
        const { tmdbId, mediaType } = req.body;
        const userId = req.userId; // From isAuthenticated middleware

        // Check if already exists to avoid unique constraint error
        const existing = await WatchLater.findOne({ userId, tmdbId, mediaType });
        if (existing) {
            return res.status(400).json({
                success: false,
                message: "Already in your list"
            });
        }

        const watchLater = new WatchLater({ userId, tmdbId, mediaType });
        await watchLater.save();

        res.status(201).json({
            success: true,
            message: "Added to watch later"
        });
    } catch (error) {
        console.error("Add to WatchLater error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to add to watch later"
        });
    }
}

export const removeFromWatchLater = async (req, res) => {
    try {
        const { tmdbId, mediaType } = req.body;
        const userId = req.userId;

        const result = await WatchLater.findOneAndDelete({ userId, tmdbId, mediaType });

        if (!result) {
            return res.status(404).json({
                success: false,
                message: "Item not found in your list"
            });
        }

        res.status(200).json({
            success: true,
            message: "Removed from watch later"
        });
    } catch (error) {
        console.error("Remove from WatchLater error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to remove from watch later"
        });
    }
}

export const getWatchLater = async (req, res) => {
    try {
        const userId = req.userId;
        const list = await WatchLater.find({ userId });
        res.status(200).json({
            success: true,
            results: list
        });
    } catch (error) {
        console.error("Get WatchLater error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to get watch later"
        });
    }
}