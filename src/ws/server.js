import prisma from "../../lib/prisma.js";
import { WebSocketServer } from 'ws';import WebSocket from 'ws';
import ACRCloud from 'acrcloud';
import 'dotenv/config';


const acr = new ACRCloud({
    host: process.env.ACR_HOST,
    access_key: process.env.ACR_ACCESS_KEY,
    access_secret: process.env.ACR_ACCESS_SECRET
});

// Taille du buffer pour 4 secondes de son (16kHz, 16bit mono)
const MIN_BUFFER_SIZE = 16000 * 2 * 4;

function sendJson(socket, json) {
    if(socket.readyState!==WebSocket.OPEN) return;
    socket.send(JSON.stringify(json));
}


export function attachWebSocketServer(server) {
    const wss = new WebSocketServer({
        noServer: true,
        path: '/ws',  // Path pour vos clients web
        maxPayload: 1024 * 1024
    });

    // ✅ LOGIQUE 1: Upgrade HTTP → WebSocket (même port)
    server.on('upgrade', async (req, socket, head) => {
        let pathname;
        try {
            const url = new URL(req.url, `http://${req.headers.host}`);
            pathname = url.pathname;
        } catch (e) {
            socket.write('HTTP/1.1 400 Bad Request\r\n\r\n');
            socket.destroy();
            return;
        }

        if (pathname === '/ws') {
            // Protection optionnelle (rate limiting)
            // ... votre logique Arcjet si besoin

            wss.handleUpgrade(req, socket, head, (ws) => {
                wss.emit('connection', ws, req);
            });
        } else {
            socket.destroy();
        }
    });

    // Connection du websocket

    wss.on('connection', (socket, req) => {
        console.log('Client connecté 🎧');
        socket.isActive = true;
        //heartbeat pour verifier si le client est actif
        socket.on('pong', () => {
            socket.isActive = true;
        });

        sendJson(socket, {
            type: 'welcome',
            message: 'Prêt pour la reconnaissance musicale'
        });
        socket.on('error', console.error);

        let audioBuffer = Buffer.alloc(0);
        let isAnalyzing = false;

        socket.on('message', async (message) => {
            // On s'assure que le message est binaire
            const chunk = Buffer.isBuffer(message) ? message : Buffer.from(message);
            audioBuffer = Buffer.concat([audioBuffer, chunk]);

            // Limite de sécurité pour éviter la saturation mémoire (max 20s de son environ)
            const MAX_BUFFER_SIZE = MIN_BUFFER_SIZE * 5;
            if (audioBuffer.length > MAX_BUFFER_SIZE) {
                audioBuffer = audioBuffer.slice(-MIN_BUFFER_SIZE);
            }

            // Si on a 4s de son et qu'on n'est pas déjà en train d'analyser
            if (audioBuffer.length >= MIN_BUFFER_SIZE && !isAnalyzing) {
                isAnalyzing = true;
                console.log('Analyse en cours...');

                try {
                    const result = await acr.identify(audioBuffer);

                    if (result.status.code === 0 && result.metadata.music) {
                        const track = result.metadata.music[0];

                        // Sauvegarde Prisma
                        const saved = await prisma.recognizedTrack.upsert({
                            where: { acrId: track.acrid },
                            update: {},
                            create: {
                                acrId: track.acrid,
                                title: track.title,
                                artistName: track.artists[0].name,
                                albumName: track.album?.name,
                            }
                        }).catch(err => {
                            console.error('Erreur DB:', err);
                            return null;
                        });

                        if (saved) {
                            socket.send(JSON.stringify({ type: 'SUCCESS', data: saved }));
                        }

                        socket.send(JSON.stringify({ type: 'SUCCESS', data: saved }));
                        // On peut vider le buffer après un succès
                        audioBuffer = Buffer.alloc(0);
                    } else {
                        // Si rien n'est trouvé, on retire les 2 vieilles secondes pour "glisser"
                        audioBuffer = audioBuffer.slice(MIN_BUFFER_SIZE / 2);
                        socket.send(JSON.stringify({ type: 'RETRYING' }));
                    }
                } catch (err) {
                    console.error('Erreur ident:', err);
                } finally {
                    isAnalyzing = false;
                }
            }
        });

        socket.on('close', () => {
            console.log('Client déconnecté');
            audioBuffer = null;
        });
    });

    // ✅ LOGIQUE 3: Keep-alive toutes les 30s
    const interval = setInterval(() => {
        wss.clients.forEach((socket) => {
            if (socket.isActive === false) return socket.terminate();
            socket.isActive = false;
            socket.ping();
        });
    }, 30000);

    wss.on('close', () => {
        clearInterval(interval);
    });
}


