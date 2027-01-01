"use client";
import { useState } from "react";
import Editor from "@monaco-editor/react";

export function CodeEditor({problemId}:{problemId:number}) {
  const [code, setCode] = useState("# Read input with input() and print the answer\n");
  const [submit,setSubmit] = useState(false);
  const [status,setStatus] = useState("");

  async function Submit(){
    setSubmit(true);
    setStatus("QUEUED");
    try{
       const res = await fetch("/api/submissions",{
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({problemId,code})
    });
    if(!res.ok) return setStatus("Submission failed");
    const {id} = await res.json(); 
    for(let i =0; i<30; i++){
      await new Promise((r)=>{setTimeout(r,1000)});
      const check = await fetch(`/api/submissions/${id}`);
      if(!check.ok) return setStatus("Could not fetch the result");
      const data = await check.json();
      setStatus(data.status);
      if(data.status !== "QUEUED" && data.status !== "RUNNING") return;
    }
    setStatus("Still processing, Check back later");
    }
    catch{
      setStatus("something went wrong")
    }
    finally{
      setSubmit(false);
    }
  }

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-white/15 bg-white/5">
      <div className="flex items-center justify-between px-4 py-2">
        <span className="text-sm text-white/70">Python</span>
         <div className="flex gap-2">
          <button
            disabled
            className="rounded-md border border-white/30 px-4 py-1 text-sm disabled:opacity-50"
          >
            Run
          </button>
          <button
            onClick={Submit}
            disabled={submit}
            className="rounded-md bg-white/90 px-4 py-1 text-sm text-black disabled:opacity-50 hover:bg-white/80 hover:cursor-pointer"
          >
            Submit
          </button>
          <span>{status}</span>
        </div>
      </div>
      <div className="min-h-0 flex-1">
        <Editor
          height="100%"
          language="python"
          theme="vs-dark"
          value={code}
          onChange={(value) => setCode(value ?? "")}
          options={{ minimap: { enabled: false }, fontSize: 14, automaticLayout: true }}
        />
      </div>
    </div>
  );
}