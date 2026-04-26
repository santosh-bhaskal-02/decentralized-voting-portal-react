import AppRoutes from "@/routes/AppRoutes";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { Provider } from "react-redux";
import { authStore } from "./store/auth.store";
import LoadingSpinner from "@/components/Common/LoadingSpinner";

import Chatbot from "@/components/Chatbot/Chatbot";

const queryClient = new QueryClient();


const App = () => {

  return (
    <Provider store={authStore}>
      <QueryClientProvider client={queryClient}>
        <AppRoutes />
        <LoadingSpinner />
        <Chatbot />
      </QueryClientProvider>
    </Provider>
  );
};


export default App;
