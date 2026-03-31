export interface IUser {
    userName?: string,
    email:string,
    password:string,
}

export interface IObservableState{
    isLoading: boolean,
    isError: string|null,
    isSuccess: boolean,
    isLogin: boolean,
}

export interface ITodo{
    id:number,
    todo: string,
    startTime: Date,
    endTime: Date,
    completed: boolean,
    userId: string,
}

export interface CalenderInfo {
    selectedDate: string;
    selectedTime: string;
}

export interface ITodoFunction {
    handleComplete?:(id:number, completed:boolean) => void;
    handleDelete ?: (id:number) => void;
    handleEdit ?: (id:number) =>void;
}