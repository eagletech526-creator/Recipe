import { Redirect } from 'expo-router'
import React from 'react'

const RedirectScreen = () => {
  return (
    <Redirect href={"/(tabs)"}/>
  )
}

export default RedirectScreen


