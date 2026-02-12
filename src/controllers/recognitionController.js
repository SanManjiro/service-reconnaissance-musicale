import { recognitionService } from '../services/recognitionService.js';

export const recognitionController = {
    getHistory: async (req, res) => {
        try {
            const { userId } = req.query;

            if (!userId) {
                return res.status(400).json({ error: 'L\'ID utilisateur est requis' });
            }

            // On verifie  si l'utilisateur qui fait la requête est celui dont on cherche l'historique
            if (req.user && req.user.id !== userId) {
                return res.status(403).json({ error: 'Accès non autorisé à cet historique' });
            }

            const history = await recognitionService.getUserHistory(userId);
            res.json(history);
        } catch (error) {
            res.status(500).json({ error: 'Erreur lors de la récupération de l\'historique' });
        }
    }
};
