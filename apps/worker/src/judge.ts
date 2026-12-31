import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";

export type Verdict =
  | "ACCEPTED" | "WRONG_ANSWER" | "TIME_LIMIT" | "MEMORY_LIMIT" | "RUNTIME_ERROR";

interface Limits {
  timeLimitMs: number;
  memoryLimitMb: number;
}

function runOnce(code:string,input:string,limits:Limits){
    const name = `judge-${randomUUID()}`;
     const args = [
    "run", "--rm", "-i", "--name", name,
    "--network", "none",
    "--memory", `${limits.memoryLimitMb}m`,
    "--memory-swap", `${limits.memoryLimitMb}m`,
    "--cpus", "1",
    "--pids-limit", "64",
    "--read-only",
    "--cap-drop", "ALL",
    "--security-opt", "no-new-privileges",
    "--user", "65534:65534",
    "python:3.12-slim",
    "timeout", "-k", "0.5", `${limits.timeLimitMs / 1000}`,
    "python", "-c", code,
  ];
    const started = Date.now();
    return new Promise<{verdict:Verdict|null;stdout:string;stderr:string}>(
        (resolve,reject)=>{
            const child = execFile("docker",args,
                {timeout:limits.timeLimitMs+5000,killSignal:"SIGKILL",maxBuffer:1024*1024},
                (error,stdout,stderr) =>{
                    const done = (verdict:Verdict|null)=>
                        resolve({
                            verdict,stdout,stderr
                        });
                        if(!error) return done(null);
                        execFile("docker",["kill",name],()=>{});
                        const exit : unknown = error.code;
                        if(exit === "ERR_CHILD_PROCESS_STDIO_MAXBUFFER") return done("RUNTIME_ERROR");
                        if(error.killed || exit === 124) return done("TIME_LIMIT");
                        if(exit === 137){
                            return done(Date.now()-started >= limits.timeLimitMs?"TIME_LIMIT":"MEMORY_LIMIT");
                        }
                        if(exit === 125 || typeof exit !== "number") return reject(error);
                        done("RUNTIME_ERROR");
                },
            );
            child.stdin?.on("error",()=>{});
            child.stdin?.end(input);
        },
    );
}

const normalize = (text:string)=>{
    text.trimEnd().split("\n").map((line)=>line.trimEnd()).join("\n");
}

export async function judge(code:string, testCases:{input:string,expected:string}[],limits:Limits)
:Promise<{ status:Verdict;error:string|null }> {
    if(testCases.length === 0) throw new Error("Problem has no test cases");
    for(const test of testCases){
        const result = await runOnce(code,test.input,limits);
        if(result.verdict){
            return {status:result.verdict,error:result.stderr.slice(0,2000) || null};
        }
        console.log(JSON.stringify({ code, input: test.input, expected: test.expected, got: result.stdout }));
        if(normalize(result.stdout) !== normalize(test.expected)){
            return {status:"WRONG_ANSWER",error:null}
        }
    }
    return {status:"ACCEPTED",error:null};
}