import {Button} from "@/components/ui/button.tsx";
import {Label} from "@/components/ui/label.tsx";
import {Input} from "@/components/ui/input.tsx";
import {toast} from "sonner";
import {error} from "@tauri-apps/plugin-log";
import {startAi} from "@/lib/backend.ts";
import {insertRecord} from "@/lib/config.ts";
import {Field, FieldGroup} from "@/components/ui/field.tsx";
import {Dispatch, SetStateAction, useRef, useState} from "react";
import {Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger} from "@/components/ui/dialog.tsx";

const SetupModal = ({ className, setAiReady }: {className: string, setAiReady: Dispatch<SetStateAction<boolean>>}) => {
    const apiKeyInputRef = useRef<HTMLInputElement>(null);
    const assemblyKeyInputRef = useRef<HTMLInputElement>(null);
    const [open, setOpen] = useState<boolean>(false);

    const openAISaveHandler = async () => {
        const saveAPIKeyPromise = new Promise(async (resolve, reject) => {
            try {
                if (!apiKeyInputRef.current) {
                    await error("API Key input reference is null.");
                    reject();
                    return;
                }
                setOpen(false);
                if (apiKeyInputRef.current.value) {
                    await insertRecord("apiKey", apiKeyInputRef.current.value);
                }
                if (assemblyKeyInputRef.current) {
                    await insertRecord("assemblyKey", assemblyKeyInputRef.current.value);
                }
                resolve("");
            } catch (message) {
                await error("Failed to save API Key");
            }
            setAiReady(false);
            await startAi();
            setAiReady(true);
        });

        toast.promise(saveAPIKeyPromise, {
            loading: "Saving...",
            success: "Saved OpenAI Config Successfully!",
            error: "Failed to save API Key.",
        });
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className={className}>Setup</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>AI Companion Setup</DialogTitle>
                </DialogHeader>
                <FieldGroup className="flex flex-col justify-start mt-2">
                    <Field>
                        <Label htmlFor="apikey">OpenAI API Key</Label>
                        <Input id="apikey" ref={apiKeyInputRef} placeholder="sk-proj..." />
                    </Field>
                    <Field>
                        <Label htmlFor="assemblyKey">AssemblyAI API Key</Label>
                        <Input id="assemblyKey" ref={assemblyKeyInputRef} placeholder="sk-proj..." />
                    </Field>
                    <Button type="button" onClick={openAISaveHandler} className="self-start">Save</Button>
                </FieldGroup>
            </DialogContent>
        </Dialog>
    )
}

export { SetupModal }