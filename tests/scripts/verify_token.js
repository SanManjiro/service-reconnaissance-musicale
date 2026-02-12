import 'dotenv/config';
import { verifyUserToken } from '../../middlewares/auth.js';

const token = process.env.TEST_TOKEN || 'eyJhbGciOiJSUzI1NiJ9.eyJ1c2VySWQiOjE5LCJpYXQiOjE3NzA4NTgzNjgsImV4cCI6MTc3MDg1OTI2OH0.Sgmbo7oV72cuFA7zOdwYndYfLC2qXC6AHePp5AgGxiP-cabbmMIYlLDEriQFKwVJ_6Cs_DfV0Wf5MHA5DToXq1eyZlm8xchKaZlRbOnN2Cz_vMZKrR8dAdYjHJz8A0AYWi7wtNyCWMxdwRYs_T1SOPY8DzQz-SkXHW5PlYpdxB6DLJ3eZEfRlIdvh4tWejjuWU_loi50lrwoZVbF0-sMHpr4UphIMXgWN3ZNoxhwra51Om2LW2vspqr_fSBJo4dXut0KNY8ThubJJ45o92p1crYRNNqhV4AJP6-X9J5JLYSKCq_R8f7tCmSjuYuVNbksbAmgyttXxQKkVVfkTSk9cw';

async function testToken() {
    console.log('Analyse du Token...');
    
    // Analyse manuelle rapide (payload)
    try {
        const payloadBase64 = token.split('.')[1];
        const payload = JSON.parse(Buffer.from(payloadBase64, 'base64').toString());
        console.log('Payload extrait :', payload);
        
        const now = Math.floor(Date.now() / 1000);
        if (payload.exp < now) {
            console.log(`Le token est EXPIRÉ depuis le ${new Date(payload.exp * 1000).toLocaleString()}`);
        } else {
            console.log(`Le token est temporellement VALIDE (expire le ${new Date(payload.exp * 1000).toLocaleString()})`);
        }
    } catch (e) {
        console.error('Impossible de lire le payload du token.');
    }

    console.log('\nTentative de vérification via le middleware (nécessite la clé publique et la DB)...');
    try {
        const user = await verifyUserToken(token);
        console.log('Token VALIDÉ par le système !');
        console.log('Utilisateur identifié :', user);
    } catch (error) {
        console.error('Échec de la vérification système :', error.message);
        console.log('Raisons possibles : Clé publique incompatible, Signature invalide, ou Utilisateur inexistant dans la base de données de ce service.');
    }
}

testToken();
