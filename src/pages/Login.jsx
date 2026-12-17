import { Input, Button } from '@chakra-ui/react'
import React, { useState } from 'react'
import loginBg from "../images/loginBg.png"
import googleimg from "../images/search.png"
import "../style/login.css"
import { Link ,useNavigate, useLocation } from "react-router-dom";
import { useUserAuth } from "../context/Authcontext";
import { Alert } from "@chakra-ui/react";
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../firebase-config/config';
import * as authUtils from '../utils/authUtils.js';

export const Login = () => {
    const [email,setEmail] = useState("");
    const [pass,setPass] = useState("")
    const [error,setError] = useState("")
    const [resetMessage,setResetMessage] = useState("")
    const [isResetting,setIsResetting] = useState(false)
    const {login,googleSignin} = useUserAuth()
    const navigate = useNavigate()
    const location = useLocation()
    const adminEmail = authUtils.getConfiguredAdminEmail();

    const handlePasswordReset = async() => {
      setError("")
      setResetMessage("")
      if (!adminEmail) {
        setError("Admin email is not configured. Set REACT_APP_ADMIN_EMAIL and try again.")
        return
      }

      setIsResetting(true)
      try {
        await sendPasswordResetEmail(auth, adminEmail)
        setResetMessage(`Password reset link sent to ${adminEmail}. Check your inbox and spam folder.`)
      } catch (err) {
        setError(`Could not send password reset email: ${err.message}`)
      } finally {
        setIsResetting(false)
      }
    }

    // handle sign in 
    const handlesignin = async() => {
      setError("")
      setResetMessage("")
      try{
        await login(email,pass)
        alert("Login Successfully")
        const params = new URLSearchParams(location.search);
        const next = params.get("next") || "/turf";
        navigate(next);
      } catch(err) {
        if (err.code === "auth/too-many-requests") {
          setError("Too many login attempts. Please wait a few minutes and try again. If this persists, check Firebase Console auth settings.");
          return;
        }

        if (err.code === "auth/user-not-found" && authUtils.isMatchingAdminEmail(email, adminEmail)) {
          setError("Admin account not found. Please sign up or contact support.");
          return;
        }

        if ((err.code === "auth/wrong-password" || err.code === "auth/invalid-login-credentials") && authUtils.isMatchingAdminEmail(email, adminEmail)) {
          setError("Admin login failed. Use 'Forgot admin password?' to request a reset link.");
          return;
        }

        setError(err.message);
      }
    }
    const signinWithgoogle = async() => {
      try{
       await googleSignin()
       const params = new URLSearchParams(location.search);
        const next = params.get("next") || "/turf";
        navigate(next);
      }catch(err){
        console.log(err)
      }
    }
  return (
    <div id='loginContainer' className='login-page'>
        <div id='loginBg'>
            <img src={loginBg} alt="" />
        </div>
        <div id='loginform'>
            <h1 id='headingLogin'>LOGIN</h1>
            {
            error && <Alert variant={"subtle"} status='error'>{error}</Alert>
           }
            {
            resetMessage && <Alert variant={"subtle"} status='success'>{resetMessage}</Alert>
           }
            <div>
              <p id='username'>EMAIL</p>
              <Input type="text" placeholder='EMAIL' onChange={(e)=>setEmail(e.target.value)} border="2px solid black"/>
            </div>
            <div>
               <p id='password'>PASSWORD</p>
               <Input type="password" placeholder='PASSWORD' onChange={(e)=>setPass(e.target.value)} border="2px solid black"/>
               <Button id='forgotPasswordBtn' variant='link' colorScheme='red' onClick={handlePasswordReset} isDisabled={isResetting}>
                 {isResetting ? "Sending reset link..." : "Forgot admin password?"}
               </Button>
            </div>
            <Button id='loginFormBtn' onClick={handlesignin}>Login</Button>
            <Button id='loginwithBtn' onClick={signinWithgoogle}>
              <div id='glogo'>
                <img src={googleimg} alt="" />
              </div>
              <p id='gtext'>Login with Google</p>
            </Button>
             <p>Don't have an account? <Link to={"/signup"}>Sign Up</Link></p>
        </div> 
    </div>
  )
}
