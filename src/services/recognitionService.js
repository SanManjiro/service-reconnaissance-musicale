import prisma from "../../lib/prisma.js";

export class recognitionService {
    static async storeRecognition(track, userId) {
        try {
            return await prisma.recognizedTrack.upsert({
                where: { acrId: track.acrid },
                update: {},
                create: {
                    acrId: track.acrid,
                    title: track.title,
                    artistName: track.artists?.[0]?.name || 'Unknown Artist',
                    albumName: track.album?.name,
                    userId: String(userId),
                    label: track.label,
                    releaseDate: track.release_date
                }
            });
        } catch (err) {
            return null;
        }
    }

    static async getUserHistory(userId) {
        try {
            return await prisma.recognizedTrack.findMany({
                where: { userId: userId },
                orderBy: { recognizedAt: 'desc' }
            });
        } catch (err) {
            throw err;
        }
    }
}
