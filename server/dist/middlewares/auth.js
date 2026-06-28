"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAuth = void 0;
const clerk_sdk_node_1 = require("@clerk/clerk-sdk-node");
// This middleware checks for a valid Clerk JWT in the Authorization header
// and populates req.auth with the user's details.
exports.requireAuth = (0, clerk_sdk_node_1.ClerkExpressRequireAuth)();
