import { UnauthorizedException } from "../lib/exceptions.js";
import { verifyToken } from "../lib/jwt.js";
import prisma from "../lib/prisma.js";
import axios from "axios";

//duree de mise en cache de la cle 24h
const CACHE_DURATION = 24 * 60 * 60 * 1000;
const FETCH_TIMEOUT = 5000;

let publicKeyCache = null;
let lastFetchTime = 0;

async function fetchPublicKeyFromService() {
    try {
        const response = await axios.get(
            `${process.env.AUTH_SERVICE_URL}/api/key/publicKey`,
            {
                timeout: FETCH_TIMEOUT,
                headers: {
                    'Accept': 'application/json'
                }
            }
        );

        const publicKey = response.data?.data?.publicKey || response.data?.publicKey;

        if (!publicKey) {
            throw new Error('Format de reponse invalide');
        }

        publicKeyCache = publicKey;
        lastFetchTime = Date.now();

        return publicKeyCache;

    } catch (error) {
        throw new Error(`Service d'authentification inaccessible: ${error.message}`);
    }
}

async function getPublicKey() {
    const now = Date.now();

    // Retourne la cle en cache si elle est encore valide
    if (publicKeyCache && (now - lastFetchTime) < CACHE_DURATION) {
        return publicKeyCache;
    }
    //dans le cas contraire on relance une nouvelle requete pour l'obtenir
    return await fetchPublicKeyFromService();
}

export async function verifyUserToken(token) {
    try {
        const response = await axios.post(
            `${process.env.AUTH_SERVICE_URL}/api/auth/check-token-blacklist`,
            { token: token },
            {
                timeout: FETCH_TIMEOUT,
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                }
            }
        );

        if (response.data && response.data.blacklisted === true) {
            throw new UnauthorizedException('Token révoqué');
        }

        const publicKey = await getPublicKey();

        const payload = await verifyToken(token, publicKey);

        if (!payload) {
            throw new UnauthorizedException();
        }

        const user = {
            id: payload.userId || payload.id,
            ...payload
        };
        return user;
    } catch (error) {
        throw new UnauthorizedException();
    }
}

export async function auth(req, res, next) {
    try {
        const bearerToken =
            req.headers["authorization"] || req.headers["Authorization"];

        if (!bearerToken || !bearerToken.startsWith("Bearer ")) {
            throw new UnauthorizedException();
        }

        const token = bearerToken.split(" ")?.[1];

        const user = await verifyUserToken(token);
        req.user = user;
        req.userid = user.id;

        next();
    } catch (error) {
        if (error instanceof UnauthorizedException) {
            res.status(401).json({ error: error.message });
        } else {
            next(error);
        }
    }
}
