import { children, createContext , useContext ,useEffect , useState } from "react";
import api from "../api/axios";
import { CreditCard, ReceiptEuro } from "lucide-react";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user,setUser] = useState(null);
    const[loading, setLoading] = useState(true);

    //check whether a user is already logged in

    useEffect(() => {   
        const checkAuth = async() => {
            const token = localStorage.getItem("token");


            if(!token){
                setLoading(false);
                return; 
            }

            try{
                const response = await api.get("/user");

                //Handle either a direct user object or { user:...}
                const userData = response.data.user ?? response.data;

                setUser(userData);
            }catch(error){
                //Invalid or expired token
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                setUser(null);
            }finally{
                setLoading(false);
            }
        };

        checkAuth();
    },[]);

    //Login

    const login = async(Credentials) => {
        const response = await api.post("/login",Credentials);

        const token =
            response.data.token ?? 
            response.data.access_token ?? 
            response.data.data?.token;

        if(!token){
            throw new Error("Token not found in login response");
        }

        localStorage.setItem("token",token);

        //Fetch authencaticated user using new token
        const userResponse = await api.get("/user");

        const userData = userResponse.data.user ?? userResponse.data;

        setUser(userData);

        localStorage.setItem("user",JSON.stringify(userData));

        return userData;
    };

    //Register

    const register = async (userData) => {
        const response = await api.post("/register",userData);

        const token = 
            response.data.token ?? 
            response.data.access_token ?? 
            response.data.data?.token;

        if(!token){
            throw new Error("Token not found in register response");
        }

        localStorage.setItem("token",token);

        const userResponse = await api.get("/user");
        const registeredUser = userResponse.data.user ?? userResponse.data;

        setUser(registeredUser);

        localStorage.setItem("user",JSON.stringify(registeredUser));
        
        return registeredUser;
    };

    //Logout
    const logout = async() => {
        try{
            await api.post("/logout");
        }catch(error){
            console.error("Logout API error:",error);
        }finally{
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
    }
    };

    const value = {
        user,
        loading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
    };

    return(
        <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
    );

};

export const useAuth = () => {
    return useContext(AuthContext);
};
