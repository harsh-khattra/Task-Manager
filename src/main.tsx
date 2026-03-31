import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'bootstrap/dist/css/bootstrap.min.css';
import {DndProvider} from 'react-dnd'
import {HTML5Backend} from 'react-dnd-html5-backend'
import { StoreProvider } from './context/storeProvider'
import { createBrowserRouter,RouterProvider } from 'react-router-dom'

import Todo from './modules/todo/todo'
import SignUpComponent from './modules/auth/forms/signup_component'
import LoginComponent from './modules/auth/forms/login_component'

const router = createBrowserRouter([
  {
    path:"/",
    element: <Todo/>
  },
  {
    path: "/login",
    element: <LoginComponent/>
  },
  {
    path: "/signup",
    element: <SignUpComponent/>
  }
])

createRoot(document.getElementById('root')!).render(
    <StrictMode>
    <DndProvider backend={HTML5Backend}>
      <StoreProvider>
        <RouterProvider router={router}>
        </RouterProvider>
      </StoreProvider>
    </DndProvider>
    </StrictMode>,
)
