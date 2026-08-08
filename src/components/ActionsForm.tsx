import {ActionsTable} from "@/components/actions/actions-table.tsx";
import {Dialog, DialogContent, DialogHeader, DialogTitle} from "@/components/ui/dialog.tsx";
import {Field, FieldDescription, FieldGroup} from "@/components/ui/field.tsx";
import {Label} from "@/components/ui/label.tsx";
import {Input} from "@/components/ui/input.tsx";
import {Textarea} from "@/components/ui/textarea.tsx";
import {Button} from "@/components/ui/button.tsx";
import {Action, getColumns} from "@/components/actions/columns.tsx";
import {useState} from "react";
import {Config} from "@/lib/config.ts";

const defaultActionConfig: Action = {
    id: "",
    actionId: "",
    description: "",
}

const ActionsForm = ({ userConfig, updateConfig }: { userConfig: Config, updateConfig: (data: any) => void }) => {
    const [actionDialogState, setActionDialogState] = useState<boolean>(false)
    const [action, setAction] = useState<Action>(defaultActionConfig);

    const addActionHandler = () => {
        if (action.id) {
            const editedAction = userConfig.actions.find((a) => a.id === action.id);
            if (editedAction) {
                const index = userConfig.actions.indexOf(editedAction);
                const newActions = [...userConfig.actions];
                newActions[index] = action;
                updateConfig({actions: newActions})
            }
        } else {
            updateConfig({actions: [...userConfig.actions, { ...action, id: crypto.randomUUID() }]});
        }
        setAction(defaultActionConfig);
        setActionDialogState(false);
    }
    const removeActionHandler = (id: string) => {
        const data = userConfig.actions.filter(((action) => action.id !== id));
        updateConfig({actions: data});
    }

    const openActionSheet = (action?: Action) => {
        if (action) {
            setAction(action);
        }
        setActionDialogState(true);
    }

    const columns = getColumns(removeActionHandler, openActionSheet);

    return (
        <>
            <ActionsTable data={userConfig.actions} columns={columns} />
            <Dialog open={actionDialogState} onOpenChange={setActionDialogState}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{action.id ? "Edit Action" : "New Action"}</DialogTitle>
                    </DialogHeader>
                    <FieldGroup className="flex flex-col justify-start mt-2">
                        <Field>
                            <Label htmlFor="actionid">Action ID</Label>
                            <FieldDescription>The ID of the Streamer.Bot Action</FieldDescription>
                            <Input id="actionid"
                                   onChange={(e) => setAction({...action, actionId: e.target.value})}
                                   value={action.actionId}
                            />
                        </Field>
                        <Field>
                            <Label htmlFor="actiondescription">Description</Label>
                            <FieldDescription>Make a brief description of the action</FieldDescription>
                            <Textarea id="actiondescription"
                                      onChange={(e) => setAction({...action, description: e.target.value})}
                                      value={action.description}/>
                        </Field>
                        <Button type="button" onClick={addActionHandler} className="self-end">Save</Button>
                    </FieldGroup>
                </DialogContent>
            </Dialog>
        </>
    )
}

export { ActionsForm }