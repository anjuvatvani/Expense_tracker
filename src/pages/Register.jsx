import { useState } from "react";
import { Link, replace, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Wallet } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";
import "./Register.css";


function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // ADD THIS FUNCTION
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

   const handleSubmit = async (e) => {
      e.preventDefault();
      setError("");

      if (
         !formData.name.trim() ||
         !formData.email.trim() ||
         !formData.password ||
         !formData.password_confirmation
      ) {
         setError("Please fill in all fields.");
         return;
      }

      if (formData.password.length < 8) {
         setError("Password must be at least 8 characters.");
         return;
      }

      if (formData.password !== formData.password_confirmation) {
         setError("Passwords do not match.");
         return;
      }

      try {
         setLoading(true);

         await register(formData);
         toast.success("Account created successfully! Please sign in.");
         navigate("/dashboard", { replace: true });
      }
      catch (err) {
         const validationErrors = err.response?.data?.errors;

         if (validationErrors) {
            const firstError = Object.values(validationErrors)[0];
            setError(Array.isArray(firstError) ? firstError[0] : firstError);
         } else {
            setError(
               err.response?.data?.message ||
               err.message ||
               "Registration failed.Please try again."
            );
         }
      } finally {
         setLoading(false);
      }
   };

   return (
      <div className="register-page">
         <div className="register-card">

            {/* {Brand} */}
            <div className="register-brand">
               <div className="register-brand-icon">
                  <Wallet size={24} />
               </div>
               <span>Expense Tracker</span>
            </div>

            {/* {Heading} */}
            <div className="register-heading">
               <h1>Creat Account</h1>
               <p>Start tracking your money smarter.</p>
            </div>

            {/* {form} */}
            <form onSubmit={handleSubmit}>
               {/* {Name} */}
               <div className="register-form-group">
                  <label htmlFor="name">Full name</label>
                  <input
                     type="text"
                     id="name"
                     name="name"
                     placeholder="Enter your name"
                     value={formData.name}
                     onChange={handleChange}
                     autoComplete="name"
                  />
               </div>

               {/* {Email} */}
               <div className="register-form-group">
                  <label htmlFor="email">Email Address</label>
                  <input
                     type="email"
                     id="email"
                     name="email"
                     placeholder="You@example.com"
                     value={formData.email}
                     onChange={handleChange}
                     autoComplete="email"
                  />
               </div>
               {/* Password */}
               <div className="register-form-group">
                  <label htmlFor="password">Password</label>

                  <div className="register-password-wrapper">
                     <input
                        type={showPassword ? "text" : "password"}
                        id="password"
                        name="password"
                        placeholder="Create a password"
                        value={formData.password}
                        onChange={handleChange}
                        autoComplete="new-password"
                     />

                     <button
                        type="button"
                        className="register-password-toggle"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                     >
                        {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                     </button>
                  </div>
               </div>

               {/* Confirm Password */}
               <div className="register-form-group">
                  <label htmlFor="password_confirmation">Confirm password</label>

                  <div className="register-password-wrapper">
                     <input
                        type={showConfirmPassword ? "text" : "password"}
                        id="password_confirmation"
                        name="password_confirmation"
                        placeholder="Confirm your password"
                        value={formData.password_confirmation}
                        onChange={handleChange}
                        autoComplete="new-password"
                     />

                     <button
                        type="button"
                        className="register-password-toggle"
                        onClick={() =>
                           setShowConfirmPassword((prev) => !prev)
                        }
                        aria-label={
                           showConfirmPassword ? "Hide password" : "Show password"
                        }
                     >
                        {showConfirmPassword ? (
                           <EyeOff size={19} />
                        ) : (
                           <Eye size={19} />
                        )}
                     </button>
                  </div>
               </div>

               {/* Error */}
               {error && <div className="register-error">{error}</div>}

               {/* Submit */}
               <button
                  type="submit"
                  className="register-submit"
                  disabled={loading}
               >
                  {loading ? "Creating account..." : "Create Account"}
               </button>
            </form>

            {/* Footer */}
            <div className="register-footer">
               <p>
                  Already have an account? <Link to="/login">Sign in</Link>
               </p>
            </div>
         </div>
      </div>
   );
}

export default Register



