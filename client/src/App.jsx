import { useState } from 'react'
import './App.css'
import WebSocketClient from './WebSocketClient'
import Chat from './Chat'

function App() {
  const [count, setCount] = useState(0)

  return <WebSocketClient/>
}

export default App
