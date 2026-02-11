import { WebSocketServer } from 'ws';
import WebSocket from 'ws';
import ACRCloud from 'acrcloud';
import 'dotenv/config';
import { verifyUserToken } from "../../middlewares/auth.js";
import { recognitionService } from "../services/recognitionService.js";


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
            try {
                const bearerToken = req.headers['authorization'] || req.headers['Authorization'];
                if (!bearerToken || !bearerToken.startsWith('Bearer ')) {
                    socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
                    socket.destroy();
                    return;
                }

                const token = bearerToken.split(' ')[1];
                const user = await verifyUserToken(token);

                // On attache l'utilisateur à la requête pour le récupérer dans 'connection'
                req.user = user;

                wss.handleUpgrade(req, socket, head, (ws) => {
                    wss.emit('connection', ws, req);
                });
            } catch (err) {
                console.error('Erreur authentification WS:', err.message);
                socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
                socket.destroy();
            }
        } else {
            socket.destroy();
        }
    });

    // Connection du websocket

    wss.on('connection', (socket, req) => {
        const user = req.user;
        console.log(`Client connecté 🎧 : ${user.email || user.id}`);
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


                        const saved = await recognitionService.storeRecognition(track, user.id);

                        if (saved) {
                            socket.send(JSON.stringify({ type: 'SUCCESS', data: saved }));
                            // On vide le buffer ensuite en cas de succès
                            audioBuffer = Buffer.alloc(0);
                        } else {
                            socket.send(JSON.stringify({ type: 'ERROR', message: 'Erreur lors de la sauvegarde' }));
                        }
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


