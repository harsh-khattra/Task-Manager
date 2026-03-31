import { Checkbox, IconButton } from "@mui/material";
import ModeEditIcon from '@mui/icons-material/ModeEdit';
import { useDrag, useDrop } from "react-dnd";
import DeleteIcon from '@mui/icons-material/Delete';
import type { ITodo, ITodoFunction } from "../../../models/i_common";
import todoStore from "../../../core/store/todo_store";
import { useEffect, useRef } from "react";
// import { runInAction } from "mobx";
import { observer } from "mobx-react-lite";

function TodoComponent({ id, todo, completed, startTime, endTime, handleComplete, handleDelete, handleEdit }: ITodo & ITodoFunction) {
    const [{ isDragging }, dragRef] = useDrag({
        type: 'todos',
        item: { id, todo, completed, startTime, endTime },
        collect: (monitor) => ({
            isDragging: monitor.isDragging(),
        }),
    })

    const [{ isOver }, sortDropRef] = useDrop({
        accept: 'todos',
        hover: (draggedItem: ITodo) => {
            if (draggedItem.id !== id) {
                todoStore.reorderTodos(draggedItem.id, id);
            }
        },
        collect: (monitor) => ({
            isOver: monitor.isOver(),
        }),
    });
    const ref = useRef<HTMLDivElement>(null);
    dragRef(sortDropRef(ref));
    function formatDateTime(date: Date | string) {
        const d = new Date(date);
        return d.toLocaleString([], {
            day: '2-digit',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    useEffect(() => {
        pastTodo();
    }, [endTime]);
    
    const pastTodo = () => {
        const end = new Date(endTime).getTime();
        const date = Date.now();
        if (end < date && !completed) {
            handleComplete?.(id,completed);
        }
    }

    return (
        <div className="d-flex justify-content-between align-items-center p-2 mb-1 bg-white border rounded"
            ref={ref}
            style={{ opacity: isDragging ? 0.5 : 1, cursor: 'grab' }}>
            <p className="text-black mb-1" style={{ textDecoration: completed ? 'line-through' : "none" }}>{todo}</p>
            <small>StartTime: {formatDateTime(startTime)}</small>
            <small>EndTime: {formatDateTime(endTime)}</small>
            <div className="d-flex align-items-center">
                <Checkbox
                    checked={completed}
                    onChange={() => handleComplete?.(id, completed)}
                    size="small"
                />
                <ModeEditIcon
                    onClick={() => handleEdit?.(id)}
                />
                <IconButton
                    color="error"
                    onClick={() => handleDelete?.(id)}
                    size="small"
                > <DeleteIcon /></IconButton>

            </div>
        </div>
    );
}

export default observer(TodoComponent);