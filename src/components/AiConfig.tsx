import {Field, FieldDescription, FieldGroup} from "@/components/ui/field.tsx";
import {Label} from "@/components/ui/label.tsx";
import {Textarea} from "@/components/ui/textarea.tsx";
import {Button} from "@/components/ui/button.tsx";
import {Status} from "@/components/Status.tsx";
import {Dispatch, SetStateAction, SubmitEventHandler, useEffect, useState} from "react";
import {startAi, sttAi} from "@/lib/backend";
import {fetchConfig, saveConfig, Config} from "@/lib/config";
import {toast} from "sonner";
import {SetupModal} from "@/components/SetupModal.tsx";
import {ActionsForm} from "@/components/ActionsForm.tsx";
import {checkPermission, requestPermission, startRecording, stopRecording} from "tauri-plugin-audio-recorder-api";
import {appDataDir, join} from "@tauri-apps/api/path";

const AiConfig = ({loadingState, setLoadingState, userConfig, setUserConfig, backendReady, aiReady, setAiReady}: { loadingState: boolean, setLoadingState: Dispatch<SetStateAction<boolean>>, userConfig: Config, setUserConfig: Dispatch<SetStateAction<Config>>, backendReady: boolean, aiReady: boolean, setAiReady: Dispatch<SetStateAction<boolean>> }) => {
    const [recordingState, setRecordingState] = useState(false);
    const updateConfig = (data: any) => {
        const newConfig = {...userConfig, ...data};
        setUserConfig(newConfig);

    }
    const recordingHandler = async () => {
        if (recordingState) {
            await stopRecording();
            setRecordingState(false);
            await sttAi()
            return;
        }

        await startRecording({
            outputPath: await join(await appDataDir(), "stt-recording"),
        });
        setRecordingState(true);

        return;
    }
    const saveHandler: SubmitEventHandler<HTMLFormElement> = async (event) => {
        event.preventDefault();

        setLoadingState(true);
        setAiReady(false);

        const savePromise = new Promise<boolean> (async (resolve, reject) => {
            try {
                await saveConfig(userConfig);
                resolve(true);

                const success = await startAi()
                if (success) {
                    setAiReady(true);
                }
            } catch (error) {
                console.error(error)
                reject();
            }

            setLoadingState(false);
        })

        toast.promise(savePromise, {
            loading: "Saving configuration...",
            success: "Configuration saved successfully!",
            error: "Failed to save configuration."
        })
    }
    const restartHandler = async () => {
        setLoadingState(true);
        setAiReady(false);

        const success = await startAi()
        if (success) {
            setAiReady(true);
        }

        setLoadingState(false);
    }

    useEffect(() => {
        if (backendReady) {
            const setupPermissions = async () => {
                const permission = await checkPermission();
                if (!permission.granted) {
                    const result = await requestPermission();
                    if (!result.granted) {
                        console.error("Microphone permission denied");
                        return;
                    }
                }
            }
            const loadingConfig = async () => {
                const fetchedConfig = await fetchConfig();
                setUserConfig(fetchedConfig);
                setLoadingState(false);
            }
            setupPermissions();
            loadingConfig();
        }
    }, [backendReady]);

    return (
        <form className="w-full" onSubmit={saveHandler}>
            <FieldGroup>
                <div className="flex gap-3 items-center w-full">
                    <Status state={aiReady} />
                    <h2 className="scroll-m-20 text-3xl font-semibold tracking-none -mt-1">
                        AI Companion
                    </h2>
                    <SetupModal className="ml-auto" setAiReady={setAiReady} />
                    <Button onClick={restartHandler} type="button" disabled={loadingState || !aiReady}>
                        Restart
                    </Button>
                    <Button type="button" onClick={recordingHandler} disabled={loadingState || !aiReady} >
                        { recordingState ? "Stop Talking" : "Talk to AI" }
                    </Button>
                </div>
                <Field>
                    <Label htmlFor="aicontext">AI Context</Label>
                    <FieldDescription>Describe how you want your companion to behave!</FieldDescription>
                    <Textarea id="aicontext" className="max-h-80" placeholder="You are a..."
                              disabled={loadingState} onChange={(e) => updateConfig({context: e.target.value})}
                              value={userConfig.context ?? ""}/>
                </Field>
                <ActionsForm userConfig={userConfig} updateConfig={updateConfig} />
                <Field orientation="horizontal">
                    <Button type="submit" disabled={loadingState}>
                        Save
                    </Button>
                </Field>
            </FieldGroup>
        </form>
    )
}

export { AiConfig }