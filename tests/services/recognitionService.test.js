import { jest } from '@jest/globals';

const mockPrisma = {
  recognizedTrack: {
    findMany: jest.fn(),
    upsert: jest.fn(),
  },
};

jest.unstable_mockModule('../../lib/prisma.js', () => ({
  __esModule: true,
  default: mockPrisma,
}));

// We need to dynamic import after mocking in ESM
const { recognitionService } = await import('../../src/services/recognitionService.js');
const { default: prisma } = await import('../../lib/prisma.js');

describe('recognitionService', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getUserHistory', () => {
    it('should return user history sorted by date desc', async () => {
      const mockHistory = [
        { id: '1', title: 'Song 1', artistName: 'Artist 1', recognizedAt: new Date() },
        { id: '2', title: 'Song 2', artistName: 'Artist 2', recognizedAt: new Date(Date.now() - 1000) },
      ];

      prisma.recognizedTrack.findMany.mockResolvedValue(mockHistory);

      const result = await recognitionService.getUserHistory('user123');

      expect(result).toEqual(mockHistory);
      expect(prisma.recognizedTrack.findMany).toHaveBeenCalledWith({
        where: { userId: 'user123' },
        orderBy: { recognizedAt: 'desc' },
      });
    });

    it('should throw error if findMany fails', async () => {
      prisma.recognizedTrack.findMany.mockRejectedValue(new Error('DB Error'));

      await expect(recognitionService.getUserHistory('user123')).rejects.toThrow('DB Error');
    });
  });

  describe('storeRecognition', () => {
    it('should upsert a recognized track', async () => {
      const mockTrack = {
        acrid: 'acr123',
        title: 'Test Title',
        artists: [{ name: 'Test Artist' }],
        album: { name: 'Test Album' },
      };
      const userId = 'user123';
      const mockSaved = { id: 'saved123', ...mockTrack };

      prisma.recognizedTrack.upsert.mockResolvedValue(mockSaved);

      const result = await recognitionService.storeRecognition(mockTrack, userId);

      expect(result).toEqual(mockSaved);
      expect(prisma.recognizedTrack.upsert).toHaveBeenCalledWith({
        where: { acrId: 'acr123' },
        update: {},
        create: {
          acrId: 'acr123',
          title: 'Test Title',
          artistName: 'Test Artist',
          albumName: 'Test Album',
          userId: 'user123',
        },
      });
    });

    it('should return null and log error if upsert fails', async () => {
      prisma.recognizedTrack.upsert.mockRejectedValue(new Error('DB Error'));
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const result = await recognitionService.storeRecognition({}, 'user123');

      expect(result).toBeNull();
      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });
});
