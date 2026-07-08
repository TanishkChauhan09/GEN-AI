import { GoogleGenAI } from "@google/genai";
import readlineSync from "readline-sync";

const ai = new GoogleGenAI({apiKey :"here i will put my own api key from google ai studio"});

// THis will automatically storing or handling the history of the conversation
// so I do not need to manually push the history array
// this will make the conversation more natural and continuous

const chat = ai.chats.create({
    model:"gemini-2.5-flash",
    // contents:[],
    history:[],
})

async function main()
{
    const userProblem = readlineSync.question("Ask your question:->");
   
    const response = await chat.sendMessage({
        message: userProblem,
    });

    console.log(response.text);
    console.log("\n");
    
    main(); 

}

await main();