import todoStore,{TodoStore} from "./todo_store";
import userStore,{UserStore} from "./user_store";

export type RootStore = {
    todoStore:TodoStore,
    userStore:UserStore
}

const rootStore: RootStore={
    todoStore,
    userStore
}

export default rootStore;