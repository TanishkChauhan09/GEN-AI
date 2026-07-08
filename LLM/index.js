// here, I am using manual way of history array to store the coversation history
// but now after this i will automate my way of storing the history array

import { GoogleGenAI } from "@google/genai";
import readlineSync from "readline-sync";

const ai = new GoogleGenAI({apiKey :"here i will put my own api key from google ai studio"});

const history = [];

async function chatting(userProblem) {

    // here i ask question to the user
    history.push({
        role:"user",
        parts:[{text: userProblem}]
    })

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: history
  });

//   fter i getting the response, i push the response to the history
 history.push({
    role:"model",
    parts:[{text:response.text}]
 })

  console.log(response.text);
}

async function main()
{
    const userProblem = readlineSync.question("Ask your question: ");
    await chatting(userProblem);
    // here i am using await to wait for the response from the AI before proceeding
    // this is important to ensure that the AI has processed the question before we ask for another one

    main(); // call main again to allow continuous conversation otherwise if I will not call, it will end after one question and again when I run this
    // this will make the history clear, so I due to not having the context of the previous conversation this will not give me the accurate predict answer 
    // like if earlier i told him that Hi, I am Tanishk Chuahan, but if I will not call main again it will end the conversation and when I will run it again it will not
    // have the context of the previous conversation, so it will not give me the accurate answer,if I call main again it will not refest the history array 
    // due to continuous running of the code, 

}

await main();