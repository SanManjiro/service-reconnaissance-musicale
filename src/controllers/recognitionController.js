const shazamService = require('../services/shazamService');

exports.recognize = async (req, res) => {
    try {

        res.status(200).json({ message: 'Recognition in progress' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
