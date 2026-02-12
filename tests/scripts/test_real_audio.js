import WebSocket from 'ws';
import fs from 'fs';
import path from 'path';
import 'dotenv/config';

// Configuration
const WS_URL = `ws://localhost:${process.env.PORT || 8000}/ws`;
const TOKEN = process.env.TEST_TOKEN || "eyJhbGciOiJSUzI1NiJ9.eyJ1c2VySWQiOjE5LCJpYXQiOjE3NzA4NTY4NDksImV4cCI6MTc3MDg1Nzc0OX0.ZI_jtRlvK247Bs9uSPP3pGSTClB7I4VT6zWi74ZbtNNZXFMEdD6yTw8zeNg1fIjDycMBWRC7ZbOLBxacTW6Vg0HLV0-l5v7V-zrYea0V5-qtLHUC-0wQdvgRUZBNAKY67k0_9EShXSpeALCSPyHhbgrPGPLMQYYx58WCk7XC3wE1mZN76kWSSkEN4X8Rs5q3m-KZ3CKg2CDpM0HeJ12QtoLz1gsWavLnSbN2-uucD4u0XQIBCyGSEsE0L0ubZmLbhiyUw6Gw-4jg2h0Xb69FwV-NyqMz0rnOLgoJi8Z4YQ0MwYNyztBA_1RA_P4PCgsGanZ-GzspT9M4RxnchGOIhg";
const AUDIO_FILE = process.argv[2] || './tests/assets/test_audio.raw'; // Chemin vers un fichier audio

if (!fs.existsSync(AUDIO_FILE)) {
    console.error(`❌ Fichier audio non trouvé : ${AUDIO_FILE}`);
    console.log('Conseil : Placez un fichier audio (ex: test.mp3 ou .wav) et passez son chemin en argument.');
    process.exit(1);
}

console.log(`Tentative de connexion à ${WS_URL}...`);

const ws = new WebSocket(WS_URL, {
    headers: {
        'Authorization': `Bearer ${TOKEN}`
    }
});

ws.on('open', () => {
    console.log('Connecté au serveur WebSocket');
    console.log(`Lecture et envoi du fichier : ${AUDIO_FILE}`);

    const stream = fs.createReadStream(AUDIO_FILE, { highWaterMark: 4000 }); // Envoi par petits morceaux

    stream.on('data', (chunk) => {
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(chunk);
        }
    });

    stream.on('end', () => {
        console.log('Envoi du flux audio terminé.');
    });
});

ws.on('message', (data) => {
    const message = JSON.parse(data);
    console.log('Réponse serveur:', message);

    if (message.type === 'SUCCESS') {
        console.log('✨ MUSIQUE RECONNUE !');
        console.table({
            Titre: message.data.title,
            Artiste: message.data.artistName,
            Album: message.data.albumName
        });
        ws.close();
    }
    
    if (message.type === 'RETRYING') {
        console.log('Le serveur accumule plus de son pour l\'analyse...');
    }
});

ws.on('error', (error) => {
    console.error('Erreur WebSocket:', error.message);
});

ws.on('close', () => {
    console.log('Connexion fermée');
});
