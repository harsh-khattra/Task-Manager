import { useState } from "react";
const AddTodoFormHOC= (WrappedComponent : any) =>{
    return function comp(props:any){
        const [showTodoFormPopup, setShowTodoFormPopup] = useState<boolean>(false);
        function addTodoFormToggler(){
            setShowTodoFormPopup(!showTodoFormPopup);
        }
        return (
            <WrappedComponent {...props} addTodoFormToggler ={addTodoFormToggler} showTodoFormPopup={showTodoFormPopup} />
        );
    }
}
export default AddTodoFormHOC;

//stores popup state
//create toggle function
//passes both to wrapped component
//so, the wrapped component doesn't need to manage popup state itself.