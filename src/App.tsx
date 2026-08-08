import "./App.css";
import {AiConfig} from "@/components/AiConfig.tsx";
import {useEffect, useState} from "react";
import {backendInit, getAiState, startAi} from "@/lib/backend.ts";
import {Config, defaultConfig} from "@/lib/config.ts";

function App() {
    const [backendReady, setBackendReady] = useState(false);
    const [aiReady, setAiReady] = useState(false);
    const [userConfig, setUserConfig] = useState<Config>(defaultConfig)
    const [loadingState, setLoadingState] = useState<boolean>(true);

    useEffect(() => {
        backendInit().then(async (success) => {
            if (success) {
                setBackendReady(true);

                const state = await getAiState();
                if (state) {
                    setAiReady(true);
                    return;
                }

                const success = await startAi();
                if (success) {
                    setAiReady(true);
                }
            }
        })
    }, []);

    return (
        <main className="w-full flex flex-col px-8 py-12">
            <h1 className="scroll-m-20 text-4xl font-extrabold tracking-tight text-balance mb-4">
                Stream Companion
            </h1>
            <div className="flex flex-col gap-x-24 gap-y-4">
                <AiConfig loadingState={loadingState} setLoadingState={setLoadingState} userConfig={userConfig} setUserConfig={setUserConfig} backendReady={backendReady} aiReady={aiReady} setAiReady={setAiReady} />
            </div>
        </main>
    );
}

export default App;
