import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import shazamService from '../../src/services/recognitionService.js';

describe('shazamService', () => {
    let mock;

    beforeEach(() => {
        mock = new MockAdapter(axios);
    });

    afterEach(() => {
        mock.restore();
    });

    it('should successfully recognize a song', async () => {
        const audioBuffer = Buffer.from('test audio content');
        const mockResponse = {
            track: {
                title: 'Test Song',
                subtitle: 'Test Artist'
            }
        };

        mock.onPost('https://shazam-song-recognition-api.p.rapidapi.com/recognize/').reply(200, mockResponse);

        const result = await shazamService.recognize(audioBuffer);

        expect(result).toEqual(mockResponse);
        expect(mock.history.post[0].data).toBe(audioBuffer.toString('base64'));
        expect(mock.history.post[0].headers['Content-Type']).toBe('text/plain');
        expect(mock.history.post[0].params.locale).toBe('fr-FR');
    });

    it('should handle errors when API call fails', async () => {
        const audioBuffer = Buffer.from('test audio content');
        
        mock.onPost('https://shazam-song-recognition-api.p.rapidapi.com/recognize/').reply(500);

        await expect(shazamService.recognize(audioBuffer)).rejects.toThrow();
    });
});
