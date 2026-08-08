import {ChatOpenAI} from "@langchain/openai"
import {MemorySaver} from "@langchain/langgraph";
import {createAgent, tool} from "langchain";
import type {ReactAgent} from "langchain";
import {AiConfig} from "../index";

let agent: any | null = null;
let agentRunning: boolean = false;
let possibleActions: AiConfig["actions"] = []

const instructions = `
You are a friendly text only Twitch Stream AI Companion. Only respond in text messages.
- You MUST trigger the ai_interactions tool at every message AFTER your response to determine what actions you want to do.

# Type of messages:
## System
- Provides either context or twitch messages.
- You will keep the information of those messages for future reference and behaviors.
- Respond with "OK", your response will be ignored.

## Events
- Provides information of an event such as a twitch follow, sub, donation, bits, redeem or more.
- You will keep the information of those messages for future reference and behaviors.
- When it is a stream event such as a Follow, Sub, Gifted Sub, Bits, you must mention the name of the person, and then comment on it.

## STT
- Provides the message recorded by the streamer.
- You will keep the information of those messages for future reference and behaviors.
`;

const getAiState = () => {
    return agentRunning;
}

const startAI = async (config: AiConfig) => {
    possibleActions = config.actions;

    const model = new ChatOpenAI({
        model: "gpt-4o",
        temperature: 0,
        apiKey: config.apiKey
    })

    agent = createAgent({
        model: model,
        checkpointer: new MemorySaver(),
    });

    try {
        const response = await agent.invoke(
            {
                messages: [
                    {
                        role: "system",
                        content: instructions
                    },
                    {
                        role: "system",
                        content: config.message
                    }
                ]
            },
            {
                configurable: {
                    thread_id: "1"
                }
            }
        )

        agentRunning = true;
        console.log("AI Started Successfully")
        return {
            success: true,
            messages: response.messages
        }
    } catch (error) {
        console.log("Failed Starting AI:", error?.toString())
        agentRunning = false;
        return {
            success: false,
            messages: error?.toString()
        }
    }
}

const messageAi = async (message: string) => {
    if (!agent) {
        return {
            success: false,
            message: "AI Companion not initiated"
        };
    }

    try {
        const response = await agent.invoke(
            {
                messages: [
                    {
                        role: "user",
                        content: message
                    },
                    {
                        role: "system",
                        content: `
                            - You must respond with a valid JSON object of the type {"message": string, "actions": string[]}, it must be minified, must not have line breaks.
                            - The message should be a string that has your response to what the user said.
                            - The actions array must be composed of action ids like so ["actionid1","actionid2","actionid3"].
                            - The actions you can do are the following: ${JSON.stringify(possibleActions)}.
                            - You need to figure out what actions you want to do according to the previous message that you sent and the previous message you received.
                            - You must only trigger those actions if you want to do it them to the streamer.
                            - If you don't want to do anything, you can return an empty array.
                        `
                    }
                ]
            },
            {
                configurable: {
                    thread_id: "1"
                }
            }
        );

        const json = JSON.parse(response.messages[response.messages.length-1].content as string);

        return {
            success: true,
            message: json.message,
            actions: json.actions
        }
    } catch (error) {
        agentRunning = false;

        return {
            success: false,
            message: error
        }
    }
}

export { startAI, messageAi, getAiState }