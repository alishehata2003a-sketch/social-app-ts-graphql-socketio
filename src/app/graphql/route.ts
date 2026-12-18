import { Router } from "express";
import { createHandler } from "graphql-http/lib/use/express";
import { makeExecutableSchema } from "@graphql-tools/schema";
import { typeDefs } from "./schema";
import { resolvers } from "./resolvers";
import { GraphQLContext, buildContext } from "./context";
import { formatGraphQLError } from "./errors";

export const schema = makeExecutableSchema({ typeDefs, resolvers });

export const graphqlRouter = Router();
// POST /graphql  { "query": "...", "variables": { ... } }
// GET  /graphql?query=... also works, handy for a quick check in the browser
graphqlRouter.all("/", createHandler<GraphQLContext>({
    schema,
    context: (req) => buildContext(req.raw),
    formatError: formatGraphQLError,
}));
