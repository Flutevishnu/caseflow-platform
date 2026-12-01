import { RouterProvider } from 'react-router/dom';
import { router } from './app/routes';
import { CurrentUserProvider } from "./shared/auth/CurrentUserProvider";

function App() {

  return (
    <CurrentUserProvider>
      <RouterProvider router={router}/>
    </CurrentUserProvider>
  )
}

export default App
