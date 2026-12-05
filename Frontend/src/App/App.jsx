import './App.css';
import { Editor } from '@monaco-editor/react';
import { useRef, useMemo } from 'react';
import { MonacoBinding } from 'y-monaco';
import * as Y from "yjs";
import { SocketIOProvider } from 'y-socket.io';

function App() {

  const editorRef = useRef(null);

  const ydoc = useMemo(()=> new Y.Doc(), []);
  const yText = useMemo(()=> ydoc.getText("monaco"), [ydoc]);

  const handleMount = (editor)=> {
    editorRef.current = editor;

    const provider = new SocketIOProvider("http://localhost:3000", "monaco", ydoc, {autoConnect: true});
    const monacoBinding = new MonacoBinding(
      yText,
      editorRef.current.getModel(),
      new Set([editorRef.current]),
      provider.awareness
    )

  }
  return (
    <>
      <main className='h-screen w-screen bg-[#0c0b27] flex gap-4 p-4'>
        <aside className='h-full w-2/5 bg-[#2E073F] border-1 border-[#8600c0] rounded-lg'></aside>
        <section className='h-full w-3/5 bg-[#20052c] border-1 border-[#EBD3F8] rounded-lg overflow-hidden  '>
          <Editor height="100%" defaultLanguage='javascript' defaultValue='// some comment' theme='vs-dark' onMount={handleMount}></Editor>
        </section>
      </main>
    </>
  )
}

export default App
