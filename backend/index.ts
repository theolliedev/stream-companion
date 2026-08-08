import {startAI, messageAi, getAiState} from "./src/ai.js";
import {Server} from "socket.io";
import { AudioTranscriptLoader } from "@langchain/community/document_loaders/web/assemblyai";
import { WebSocketServer } from "ws";

export type AiConfig = {
    apiKey: string;
    assemblyKey: string;
    actions: {
        id: string;
        actionId: string;
        description: string;
    }[]
    message: string;
}

let aiConfig: AiConfig;

const wss = new WebSocketServer({
    port: 6562
})

wss.on("connection", (client) => {
    console.log("Websocket: Connected");

    client.on("message", async (data) => {
        const message = data.toString();
        const json = JSON.parse(message);
        console.log(json);

        if (json.type === "event") {
            console.log("Websocket: Prompting");
            const res = await messageAi(message);
            console.log(res);

            if (res.success && typeof res.message == "string") {
                console.log("Websocket: Sending Message")
                client.send(JSON.stringify({
                    silent: json.silent,
                    message: res.message,
                    actions: res.actions
                }));
            }
        } else if (json.type === "stt") {
            if (json.action === "start") {
                console.log("Websocket: STT Start Recording");
                io.emit("stt:start", message);
            } else if (json.action === "stop") {
                console.log("Websocket: STT Stop Recording");
                io.emit("stt:stop", message);
            }
        }
    })

    client.on("close", () => {
        console.log("Websocket: Disconnected");
    })
})

const io = new Server({
    cors: {
        origin: ["http://localhost:1421", "http://tauri.localhost"],
        methods: ["GET", "POST"],
        credentials: true,
    },
    maxHttpBufferSize: 1e8
});

io.use(async (socket, next) => {
    if (!process.env.AUTH_TOKEN) {
        next();
        return;
    }

    const token = socket.handshake.auth.token;

    if (!token || token !== process.env.AUTH_TOKEN) {
        console.log("Socket.io: Unauthorized")
        return next(new Error("401 Not Authorized"));
    }
    console.log("Socket.io: Authenticated")
    next();
});

io.on("connection", (socket) => {
    console.log("Socket.io: Connected");

    socket.on("ai:start", async (config: AiConfig, callback) => {
        aiConfig = config;
        callback(await startAI(config));
    })

    socket.on("ai:stt", async (file: File, callback) => {
        console.log("Socket.io: STT Request");
        callback({success: true});

        const loader = new AudioTranscriptLoader({
            audio: file,
            "language_detection": true,
            "speech_models": ["universal-3-pro", "universal-2"]
        }, {
            apiKey: aiConfig.assemblyKey,
        });

        const docs = await loader.load();
        console.log("Socket.io: Prompting");

        const res = await messageAi(docs[0].pageContent);
        console.log(res);

        wss.clients.forEach((client) => {
            if (client.readyState === 1) {
                client.send(JSON.stringify({
                    silent: false,
                    message: res.message,
                    actions: res.actions
                }));
            }
        })
    })

    socket.on("ai:status" , (callback) => {
        console.log("Socket.io: Status Check");
        callback(getAiState());
    })

    socket.on('disconnect', () => {
        console.log("Socket.io: Disconnected");
    })
});

io.listen(8754)