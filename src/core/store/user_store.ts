import { action, observable, makeObservable, runInAction } from 'mobx';
import type { IObservableState, IUser } from '../../models/i_common';
import { supabaseClient } from '../../helpers/supabase';
import type { Session, User } from '@supabase/supabase-js';


export class UserStore {
    user: IUser[] = []
    sessionUser:User|null= null
    session:Session|null=null

    userState: IObservableState = {
        isLoading: false,
        isError: null,
        isSuccess: false,
        isLogin: false,
    }

    constructor() {
        makeObservable(this, {
            user: observable,
            userState: observable,
            session:observable,
            sessionUser:observable,
            signupUser: action,
            loginUser: action,
            logout: action,
           getSession:action,
        })
        
        this.getSession();
        
    }

   
    async getSession() {
        runInAction(() => {
            this.userState.isLoading = true;
        });
 
        const { data, error } = await supabaseClient.auth.getSession();
        
      console.log(data);
        if (error) {
            console.log("Session error:", error.message);
            runInAction(() => {
                this.userState.isLoading = false;
                this.userState.isError = "SESSION ERROR";
                this.userState.isLogin = false;
            });
            return null;
        }
 
        runInAction(() => {
            this.userState.isLoading = false;
            this.userState.isLogin = !!data.session;
            this.userState.isError = null;
            this.session=data.session;
            this.sessionUser=data.session?.user ?? null;

        });
        supabaseClient.auth.onAuthStateChange((event,session) => {
            this.session = session;
            this.sessionUser = session?.user ?? null;
    });
 
        return data.session;
    }

    async signupUser(user: IUser) {
        const { data, error } = await supabaseClient.auth.signUp({
            email: user.email,
            password: user.password,
            options: {
                data: {
                    userName: user.userName,
                }
            }
        });
        if (error) {
            console.log("signup error", error.message);
            runInAction(() => {
                this.userState.isError = "signup ERROR";
                this.userState.isSuccess = false;
            })

            return false;
        } else {
            console.log("User created: ", data);
            runInAction(() => {
                this.userState.isError = null;
                this.userState.isSuccess = true;
            })

            return true;
        }
    }

    async loginUser({ email, password }: IUser) {
        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email,
            password,
        });
        if (error) {
            console.log(error.message);
            runInAction(() => {
                this.userState.isError = "LOGIN ERROR";
                this.userState.isSuccess = false;
            })
            return false;
        } else {
            console.log("Login success", data);
            runInAction(() => {
                this.userState.isLogin = true;
                this.userState.isError = null;
                this.userState.isSuccess = true;
                this.session=data.session;
                this.sessionUser=data.session.user;
            })
            return true;

        }
    }

    async logout() {
        this.userState.isLoading = true;
        const { error } = await supabaseClient.auth.signOut();
        if (error) {
            console.log(error);
            runInAction(() => {
                this.userState.isError = "LOGOUT FAILED";
                this.userState.isSuccess = false;
                this.userState.isLoading = false;
            })
            return false;
        }
        runInAction(() => {
            this.userState.isLoading = false;
            this.userState.isError = null;
            this.userState.isSuccess = true;
            this.userState.isLogin = false;
            this.session=null;
            this.sessionUser=null;
        })
        return true;
    }
}
const userStore = new UserStore()
export default userStore

