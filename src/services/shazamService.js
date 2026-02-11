    import axios from "axios";

//configuration
const SHAZAM_API_KEY = process.env.SHAZAM_API_KEY;
const SHAZAM_API_HOST = 'shazam-song-recognition-api.p.rapidapi.com';
const SHAZAM_BASE_URL = `https://${SHAZAM_API_HOST}`;

class shazamService {
    static async recognize(audioBuffer) {
        try {
            const audioBase64 = audioBuffer.toString('base64');

            const response = await axios.post(
                `${SHAZAM_BASE_URL}/recognize`,
                {
                    headers: {
                        'Content-Type': 'text/plain',
                        'X-RapidAPI-Key': SHAZAM_API_KEY,
                        'X-RapidAPI-Host': SHAZAM_API_HOST
                    },
                    params: {
                        locale: 'fr-FR'
                    },
                    body:audioBase64,
                    timeout: 15000
                }
            );

            return this.formatResponse(response.data);
        } catch (error) {
            return this.handleError(error);
        }
    }

    static formatResponse(data) {
        return data;
    }

    static handleError(error) {
        throw error;
    }
}

export default shazamService;
