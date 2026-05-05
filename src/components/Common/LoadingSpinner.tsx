import { useSelector } from "react-redux";
import type { RootState } from "@/store/auth.store";
import Spinner from "./Spinner";

const LoadingSpinner = () => {
  const isLoading = useSelector((state: RootState) => state.ui.isLoading);

  if (!isLoading) return null;

  return <Spinner />;
};

export default LoadingSpinner;
