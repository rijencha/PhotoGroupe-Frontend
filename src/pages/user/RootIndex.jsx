import { useAuth } from "../../context/AuthContext";
import Home from "./Home";
import LandingHome from "./LandingHome";


const RootIndex = () => {
  const { currentUser } = useAuth();
  return currentUser ? <Home /> : <LandingHome />;
};

export default RootIndex;