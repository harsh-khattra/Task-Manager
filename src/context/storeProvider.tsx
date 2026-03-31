import {useContext,createContext} from 'react';
import rootStore from '../core/store';
import type{RootStore} from '../core/store';
import {useLocalObservable} from 'mobx-react-lite';

//create context
const StoreContext = createContext<RootStore| null>(null);
interface StoreProviderProps{
    children: React.ReactNode;
}

//context provider
export const StoreProvider = ({children}: StoreProviderProps)=>{
    const store = useLocalObservable(()=> rootStore);
    return<StoreContext.Provider value={store}>{children}</StoreContext.Provider>
}

//use context
export const useStore =()=>{
    const store =useContext(StoreContext)
    if(!store){
        throw new Error ("useStore must be used within a storeProvider");
    }
    return store;
}

