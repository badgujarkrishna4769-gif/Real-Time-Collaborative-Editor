import './App.css';
import { Editor } from '@monaco-editor/react';
import { useRef, useMemo, useState, useEffect } from 'react';
import { MonacoBinding } from 'y-monaco';
import * as Y from "yjs";
import { SocketIOProvider } from 'y-socket.io';

function App() {

  const editorRef = useRef(null);
  const [username, setUsername] = useState(()=> {
    return new URLSearchParams(window.location.search).get("username") || "";
  });
  const [users, setUsers] = useState([]);

  const ydoc = useMemo(()=> new Y.Doc(), []);
  const yText = useMemo(()=> ydoc.getText("monaco"), [ydoc]);

  const handleMount = (editor)=> {
    editorRef.current = editor;

    new MonacoBinding(
      yText,
      editorRef.current.getModel(),
      new Set([editorRef.current]),
    );
  }

  const handleJoin = (e)=> {
    e.preventDefault();
    setUsername(e.target.username.value);
    window.history.pushState({}, "", "?username=" + e.target.username.value)
  }

  useEffect(()=> {
    if(username) {
      const provider = new SocketIOProvider("/", "monaco", ydoc, {autoConnect: true});

      provider.awareness.setLocalStateField("user", {username});

      const states = Array.from(provider.awareness.getStates().values());
      setUsers(states.filter(state => state.user && state.user.username).map(state => state.user));

      provider.awareness.on("change", ()=> {
        const states = Array.from(provider.awareness.getStates().values());
        setUsers(states.filter(state => state.user && state.user.username).map(state => state.user));

      });

      function handleBeforeUnload() {
        provider.awareness.setLocalStateField("user", null);
      }

      window.addEventListener("beforeunload", handleBeforeUnload);

      return()=> {
        provider.disconnect();
        window.removeEventListener("beforeunload", handleBeforeUnload);
      }
    }
  }, [username]);


  if(!username) {
    return (
      <main className='h-screen w-screen bg-[#0c0b27] flex flex-col justify-center items-center gap-4 p-4'>
        <form onSubmit={handleJoin} className='flex flex-col justify-center items-center gap-4'>
          <input type="text" placeholder='Enter username' name='username' className='h-12 w-70 bg-[#433D8B] rounded-lg outline-none px-2 text-2xl' />
          <button className='h-12 w-70 bg-[#B6EADA] rounded-lg outline-none px-2 text-2xl'>
            Join
          </button>
        </form>
      </main>
    )
  }
  return (
    <>
      <main className='h-screen w-screen bg-[#0c0b27] flex gap-4 p-4'>
        <aside className='h-full w-2/5 bg-[#2E073F] border-1 border-[#8600c0] rounded-lg flex flex-col justify-start items-center gap-4 p-4'>
          <h2 className='h-12 w-full bg-[#E5B8F4] rounded-lg outline-none px-2 text-2xl flex justify-center items-center'>Users</h2>
          <ul className="p-4 w-full">
            {users.map((user, index) => (
              <li key={index} className="w-full bg-[#ffffff] text-black text-2xl rounded-lg flex justify-center items-center m-2">
                {user.username}
              </li>
            ))}
        </ul>
        </aside>
        <section className='h-full w-3/5 bg-[#20052c] border-1 border-[#EBD3F8] rounded-lg overflow-hidden  '>
          <Editor height="100%" defaultLanguage='javascript' defaultValue='// some comment' theme='vs-dark' onMount={handleMount}></Editor>
        </section>
      </main>
    </>
  )
}

export default App
