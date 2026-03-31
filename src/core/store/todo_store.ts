import { action, observable, makeObservable, computed, runInAction } from 'mobx';
import type { ITodo, IObservableState } from '../../models/i_common';
import { supabaseClient } from '../../helpers/supabase';

export class TodoStore {
    todos: ITodo[] = []
    todoStore: IObservableState = {
        isLoading: false,
        isError: null,
        isSuccess: false,
        isLogin: false,
    }
    editId: number | null = null;

    constructor() {
        makeObservable(this, {
            todos: observable,
            todoStore: observable,
            editId: observable,
            getTodo: action,
            addTodo: action,
            deleteTodo: action,
            completedTodo: action,
            hasTimeConflict: action,
            editTodo: action,
            editingTodo: computed,
        },
            { autoBind: true }
        );

    }

    async getTodo() {
        this.todoStore.isLoading = true;
        this.todoStore.isError = null;
        const user = (await supabaseClient.auth.getUser()).data.user;
        const { data, error } = await supabaseClient.from("Todo").select("*").eq("userId", user?.id);
        if (error) {
            console.log("error in getTodo:", error.message);
            runInAction(() => {
                this.todoStore.isError = "GET TODO ERROR";
                this.todoStore.isLoading = false;
                this.todoStore.isSuccess = false;
            })

            return false
        } else {
            runInAction(() => {
                this.todos = data;
                this.todoStore.isError = null;
                this.todoStore.isLoading = false;
                this.todoStore.isSuccess = true;
            })

            return true
        }
    }

    hasTimeConflict(newStart: Date, newEnd: Date) {
        return this.todos.some(todo => {
            if (this.editId !== null && todo.id === this.editId) return false;
            return newStart < new Date(todo.endTime) && newEnd > new Date(todo.startTime);
        })
    }

    async addTodo(toaddtodo: ITodo[]) {
        this.todoStore.isLoading = true;
        this.todoStore.isError = null;
        const user = (await supabaseClient.auth.getUser()).data.user;
        if (!user) return;


        const [{ todo, startTime, endTime }] = toaddtodo;
        const newStart = new Date(startTime);
        const newEnd = new Date(endTime);

        if (this.hasTimeConflict(newStart, newEnd)) {
            runInAction(() => {
                this.todoStore.isError = "Task time overlap with another task";
                this.todoStore.isSuccess = false;
                this.todoStore.isLoading = false;
            });
            // console.log(this.todoStore.isSuccess);

            return; //changed 
         
        }

        if (this.editId !== null) {
            const { error } = await supabaseClient.from("Todo").update([{
                todo: todo,
                startTime: newStart,
                endTime: newEnd,
            }]).eq("id", this.editId);
            runInAction(() => {
                if (error) {
                    console.log("edit todo error", error.message);
                    this.todoStore.isError = "Edit Todo Error";
                    this.todoStore.isSuccess = false;
                    this.todoStore.isLoading = false;
                } else {
                    this.editId = null;
                    this.todoStore.isError = null;
                    this.todoStore.isLoading = false;
                    this.todoStore.isSuccess = true;
                }
            })
            await this.getTodo();
            return !error;

        } else {
            const { error } = await supabaseClient.from("Todo").insert([{
                todo: todo,
                startTime: newStart,
                endTime: newEnd,
                completed: false,
                userId: user?.id,
            }]);
            if (error) {
                runInAction(() => {
                    console.log("insert Error", error.message);
                    this.todoStore.isError = "INSERT ERROR";
                    this.todoStore.isSuccess = false;
                    this.todoStore.isLoading = false;
                });
                return false;
            } else {
                runInAction(() => {
                    console.log("here");
                    this.todoStore.isError = null;
                    this.todoStore.isSuccess = true;
                    this.todoStore.isLoading = false;
                })

            }
        }
        this.getTodo();
        return true;
    }


    reorderTodos(activeId: any, overId: any) {
        const oldIndex = this.todos.findIndex(t => t.id === activeId);
        const newIndex = this.todos.findIndex(t => t.id === overId);
        if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) return;
        const [moved] = this.todos.splice(oldIndex, 1);
        this.todos.splice(newIndex, 0, moved);
    }

    async deleteTodo(id: number) {
        this.todoStore.isLoading = true;
        this.todoStore.isError = null;
        const { error } = await supabaseClient.from("Todo").delete().eq("id", id);
        if (error) {
            console.log("Delete error", error.message);
            runInAction(() => {
                this.todoStore.isError = "DELETION ERROR";
                this.todoStore.isSuccess = false;
            })
            return false;
        } else {

            runInAction(() => {
                this.todoStore.isError = null;
                this.todoStore.isLoading = false;
                this.todoStore.isSuccess = true;
            })
            this.getTodo();
            return true;
        }
    }

    async completedTodo(id: number, completed: boolean) {
        this.todoStore.isLoading = true;
        this.todoStore.isError = null;
        const { error } = await supabaseClient.from('Todo').update({ completed: !completed }).eq('id', id);
        if (error) {
            runInAction(() => {
                this.todoStore.isLoading = false;
                this.todoStore.isSuccess = false;
            })
        } else {

            runInAction(() => {
                this.todoStore.isLoading = false;
                this.todoStore.isSuccess = true;
            })
            this.getTodo();
        }
        return true;

    }

    editTodo(id: number) {
        this.editId = id;
        console.log("edit clicked!");
    }

    get editingTodo() {
        return this.todos.find(t => t.id === this.editId) || null;
    }
}

const todoStore = new TodoStore()
export default todoStore;