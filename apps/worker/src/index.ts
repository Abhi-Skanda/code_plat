import { Worker } from "bullmq";
import { db } from "@repo/db";
import { judge } from "./judge";

const worker = new Worker<{submissionId:string}>("submissions",
    async (job)=>{
        const { submissionId } = job.data;
        const {code, problem} = await db.submission.update({
            where:{id:submissionId},
            data:{status:"RUNNING"},
            include:{problem:{include:{testCases:true}}}
        });
        const{ status, error } = await judge(code,problem.testCases,problem)
        await db.submission.update({
            where:{id:submissionId},
            data:{status,error}
        });
        console.log(`${submissionId}:${status}`);
    },
    {connection:{host:"localhost",port:6379}}
);

worker.on("failed",async (job,error)=>{
    console.error("Job failed",error.message);
    if(job && job.attemptsMade >= (job.opts.attempts??1)){
        await db.submission.updateMany({
            where:{id:job.data.submissionId},
            data:{status:"INTERNAL_ERROR"},
        })
    }
})

process.on("SIGTERM",async ()=>{
    await worker.close();
    process.exit(0);
})

console.log("Worker listening for submissions")

