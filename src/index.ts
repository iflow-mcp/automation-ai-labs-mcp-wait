#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";

// Create the MCP server
const server = new Server(
  {
    name: "MCP-Wait",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Helper function for waiting
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// List tools handler
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "wait",
        description: "Wait for a specified number of seconds, useful for waiting for other tasks to finish",
        inputSchema: {
          type: "object",
          properties: {
            seconds: {
              type: "number",
              description: "The number of seconds to wait (0-30000)",
              minimum: 0,
              maximum: 30000,
            },
          },
          required: ["seconds"],
        },
      },
    ],
  };
});

// Call tool handler
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === "wait") {
    const seconds = args?.seconds as number;
    
    if (typeof seconds !== "number" || seconds < 0 || seconds > 30000) {
      throw new Error("Invalid seconds value. Must be a number between 0 and 30000.");
    }

    const ms = seconds * 1000;
    console.error(`Waiting for ${seconds} seconds...`);

    // Simple wait without progress reporting
    await sleep(ms);

    return {
      content: [
        {
          type: "text",
          text: `Waited for ${seconds} seconds successfully.`,
        },
      ],
    };
  }

  throw new Error(`Unknown tool: ${name}`);
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("MCP-Wait server started with stdio transport");
}

main().catch((error) => {
  console.error("Server error:", error);
  process.exit(1);
});