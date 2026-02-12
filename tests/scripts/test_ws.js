import WebSocket from 'ws';
import 'dotenv/config';

// Configuration
const WS_URL = `ws://localhost:${process.env.PORT || 8000}/ws`;
const TOKEN = process.env.TEST_TOKEN || 'VOTRE_TOKEN_ICI'; // À remplacer par un vrai token généré par le service auth

console.log(`Tentative de connexion à ${WS_URL}...`);

const ws = new WebSocket(WS_URL, {
    headers: {
        'Authorization': `Bearer ${TOKEN}`
    }
});

ws.on('open', () => {
    console.log(' Connecté au serveur WebSocket');
});

ws.on('message', (data) => {
    const message = JSON.parse(data);
    console.log(' Message reçu:', message);

    if (message.type === 'welcome') {
        console.log('Serveur prêt. Envoi d\'un chunk audio factice...');
        // Simulation d'envoi de données binaires (audio)
        const fakeAudio = Buffer.alloc(1024, 0);
        ws.send(fakeAudio);
    }
});

ws.on('error', (error) => {
    console.error(' Erreur WebSocket:', error.message);
    if (error.message.includes('401')) {
        console.error(' Indice: Vérifiez que le TOKEN est valide.');
    }
});

ws.on('close', () => {
    console.log('Connexion fermée');
});

console.log('Note: Ce test nécessite que le serveur soit lancé (npm run dev)');
