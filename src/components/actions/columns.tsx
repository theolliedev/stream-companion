import { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {IconPlus} from "@tabler/icons-react";

export type Action = {
    id: string
    actionId: string
    description: string
}

type GetColumnsProps = (
    removeAction: (id: string) => void,
    openActionSheet: (action?: Action) => void
) => ColumnDef<Action>[]

const getColumns: GetColumnsProps = (removeAction, openActionSheet) => {
    return [
        {
            accessorKey: "actionId",
            header: "Action",
        },
        {
            accessorKey: "description",
            header: "Description",
        },
        {
            id: "actions",
            header: () => {
              return (
                  <>
                      <Button type="button" variant="outline" onClick={() => openActionSheet()} className="h-8 w-8 p-0">
                          <IconPlus />
                      </Button>
                  </>
              )
            },
            cell: ({row}) => {
                const action = row.original;

                return (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="h-4 w-4"/>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => openActionSheet(action)}>
                                Edit
                            </DropdownMenuItem>
                            <DropdownMenuSeparator/>
                            <DropdownMenuItem variant="destructive" onClick={() => removeAction(action.id)}>
                                Delete
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                )
            }
        }
    ]
}

export { getColumns }