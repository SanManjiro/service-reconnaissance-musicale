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
                    artistName: track.artists[0].name,
                    albumName: track.album?.name,
                    userId: userId
                }
            });
        } catch (err) {
            console.error('Erreur DB storeRecognition:', err);
            return null;
        }
    }
}
