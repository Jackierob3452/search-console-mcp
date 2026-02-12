"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAuthenticatedClient = getAuthenticatedClient;
exports.getSearchConsole = getSearchConsole;
exports.getWebmasters = getWebmasters;
const googleapis_1 = require("googleapis");
const fs = __importStar(require("node:fs"));
const path = __importStar(require("node:path"));
const http = __importStar(require("node:http"));
const url = __importStar(require("node:url"));
const SCOPES = [
    "https://www.googleapis.com/auth/webmasters.readonly",
    "https://www.googleapis.com/auth/webmasters",
];
const TOKEN_DIR = process.env.GSC_TOKEN_DIR ||
    path.join(process.env.HOME || "~", ".search-console-mcp");
const TOKEN_PATH = path.join(TOKEN_DIR, "tokens.json");
const CREDENTIALS_PATH = process.env.GSC_CREDENTIALS_PATH ||
    path.join(TOKEN_DIR, "credentials.json");
function loadCredentials() {
    // Environment variables take precedence
    if (process.env.GSC_CLIENT_ID && process.env.GSC_CLIENT_SECRET) {
        return {
            client_id: process.env.GSC_CLIENT_ID,
            client_secret: process.env.GSC_CLIENT_SECRET,
        };
    }
    if (!fs.existsSync(CREDENTIALS_PATH)) {
        throw new Error(`No credentials found. Either set GSC_CLIENT_ID and GSC_CLIENT_SECRET env vars, ` +
            `or place your OAuth2 credentials JSON at ${CREDENTIALS_PATH}. ` +
            `See README for setup instructions.`);
    }
    const raw = JSON.parse(fs.readFileSync(CREDENTIALS_PATH, "utf-8"));
    const creds = raw.installed || raw.web || raw;
    return {
        client_id: creds.client_id,
        client_secret: creds.client_secret,
        redirect_uris: creds.redirect_uris,
    };
}
function createOAuth2Client(creds) {
    return new googleapis_1.google.auth.OAuth2(creds.client_id, creds.client_secret, "http://localhost:3847/oauth2callback");
}
function loadStoredTokens() {
    if (!fs.existsSync(TOKEN_PATH))
        return null;
    try {
        return JSON.parse(fs.readFileSync(TOKEN_PATH, "utf-8"));
    }
    catch {
        return null;
    }
}
function saveTokens(tokens) {
    fs.mkdirSync(TOKEN_DIR, { recursive: true });
    fs.writeFileSync(TOKEN_PATH, JSON.stringify(tokens, null, 2), {
        mode: 0o600,
    });
}
async function authenticateViaBrowser(oauth2Client) {
    const authUrl = oauth2Client.generateAuthUrl({
        access_type: "offline",
        scope: SCOPES,
        prompt: "consent",
    });
    return new Promise((resolve, reject) => {
        const server = http.createServer(async (req, res) => {
            try {
                const parsed = new url.URL(req.url, "http://localhost:3847");
                const code = parsed.searchParams.get("code");
                if (!code) {
                    res.writeHead(400);
                    res.end("Missing authorization code");
                    return;
                }
                const { tokens } = await oauth2Client.getToken(code);
                oauth2Client.setCredentials(tokens);
                saveTokens(tokens);
                res.writeHead(200, { "Content-Type": "text/html" });
                res.end("<html><body><h2>✅ Authenticated!</h2><p>You can close this window and return to your MCP client.</p></body></html>");
                server.close();
                resolve();
            }
            catch (err) {
                res.writeHead(500);
                res.end("Authentication failed");
                server.close();
                reject(err);
            }
        });
        server.listen(3847, () => {
            console.error(`\n🔐 Open this URL in your browser to authenticate:\n\n${authUrl}\n`);
            // Try to open browser automatically
            import("open")
                .then((mod) => mod.default(authUrl))
                .catch(() => {
                /* user will open manually */
            });
        });
        server.on("error", reject);
        setTimeout(() => {
            server.close();
            reject(new Error("Authentication timed out after 5 minutes"));
        }, 300_000);
    });
}
let cachedClient = null;
async function getAuthenticatedClient() {
    if (cachedClient) {
        // Refresh if expired
        const creds = cachedClient.credentials;
        if (creds.expiry_date && creds.expiry_date < Date.now() + 60_000) {
            const { credentials } = await cachedClient.refreshAccessToken();
            cachedClient.setCredentials(credentials);
            saveTokens(credentials);
        }
        return cachedClient;
    }
    const clientCreds = loadCredentials();
    const oauth2Client = createOAuth2Client(clientCreds);
    const stored = loadStoredTokens();
    if (stored) {
        oauth2Client.setCredentials(stored);
        // Refresh if expired
        if (stored.expiry_date < Date.now() + 60_000) {
            try {
                const { credentials } = await oauth2Client.refreshAccessToken();
                oauth2Client.setCredentials(credentials);
                saveTokens(credentials);
            }
            catch {
                // Refresh failed, re-authenticate
                await authenticateViaBrowser(oauth2Client);
            }
        }
    }
    else {
        await authenticateViaBrowser(oauth2Client);
    }
    cachedClient = oauth2Client;
    return oauth2Client;
}
function getSearchConsole() {
    return getAuthenticatedClient().then((auth) => googleapis_1.google.searchconsole({ version: "v1", auth }));
}
function getWebmasters() {
    return getAuthenticatedClient().then((auth) => googleapis_1.google.webmasters({ version: "v3", auth }));
}
//# sourceMappingURL=auth.js.map