import React, { createContext, useContext, useEffect, useState } from 'react'
import { AuthUser } from './AuthuserContext'
import { doc, onSnapshot } from 'firebase/firestore'
import { __DB } from '../backend/firebaseConfig'

export let FetchDataFromBackend=createContext()

const BackendUserContext = ({children}) => {
  let {authusers}=useContext(AuthUser)
  let [userData,setUserData]=useState(null)

  const uid = authusers?.uid;

  useEffect(() => {
    if (!uid) {
      setUserData(null);
      return;
    }

    const userDataRef = doc(__DB, 'users', uid);
    const unsubscribe = onSnapshot(userDataRef, (userInfo) => {
      if (userInfo?.exists()) {
        setUserData(userInfo?.data());
      } else {
        console.log('user data not found');
      }
    });

    return () => unsubscribe();
  }, [uid]);

  return (
    <FetchDataFromBackend.Provider value={{userData}}>
      {children}
    </FetchDataFromBackend.Provider>
  )
}

export default BackendUserContext