import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router/dom';
import { router } from './app/routes';
import { createQueryClient } from "./shared/api/queryClient";
import { CurrentUserProvider } from "./shared/auth/CurrentUserProvider";
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

const queryClient = createQueryClient();

function App() {

  return (
    <QueryClientProvider client={queryClient}>
      <ReactQueryDevtools initialIsOpen={false} />
      <CurrentUserProvider>
        <RouterProvider router={router}/>
      </CurrentUserProvider>
    </QueryClientProvider>
  )
}

export default App
