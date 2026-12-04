const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const dataDir = path.join(__dirname, '..', 'data');
const storePath = path.join(dataDir, 'fallbackStore.json');

function readStore() {
    try {
        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
        }
        if (!fs.existsSync(storePath)) {
            const initial = { users: [], tasks: [], messages: [] };
            fs.writeFileSync(storePath, JSON.stringify(initial, null, 2));
            return initial;
        }
        const parsed = JSON.parse(fs.readFileSync(storePath, 'utf8'));
        return {
            users: Array.isArray(parsed.users) ? parsed.users : [],
            tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
            messages: Array.isArray(parsed.messages) ? parsed.messages : []
        };
    } catch {
        return { users: [], tasks: [], messages: [] };
    }
}

function writeStore(data) {
    if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.writeFileSync(storePath, JSON.stringify(data, null, 2));
}

function generateId() {
    return crypto.randomBytes(12).toString('hex');
}

module.exports = {
    readStore,
    writeStore,
    generateId
};
