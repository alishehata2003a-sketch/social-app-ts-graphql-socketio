import { GraphQLError } from "graphql";
import { ZodError } from "zod";
import { AppError } from "../../lib/error";

const codes: Record<number, string> = {
    400: "BAD_REQUEST",
    401: "UNAUTHENTICATED",
    403: "FORBIDDEN",
    404: "NOT_FOUND",
    409: "CONFLICT",
    422: "BAD_USER_INPUT",
    429: "TOO_MANY_REQUESTS",
};

export const unauthorized = new GraphQLError("Unauthorized", { extensions: { code: "UNAUTHENTICATED", status: 401 } });

// the same mapping the REST errorHandler does, in GraphQL form
export function formatGraphQLError(error: GraphQLError | Error): GraphQLError {
    const original = (error as GraphQLError).originalError ?? error;
    if (original instanceof ZodError) {
        return new GraphQLError("Validation error", {
            originalError: original,
            extensions: { code: "BAD_USER_INPUT", status: 422, errors: original.issues },
        });
    }
    if (original instanceof AppError) {
        if (original.status === 500) console.error(original);
        return new GraphQLError(original.status === 500 ? "Server error" : original.message, {
            originalError: original,
            extensions: { code: codes[original.status] ?? "INTERNAL_SERVER_ERROR", status: original.status },
        });
    }
    if (original instanceof GraphQLError) {
        return new GraphQLError(original.message, { originalError: original, extensions: original.extensions });
    }
    console.error(original);
    return new GraphQLError("Server error", { extensions: { code: "INTERNAL_SERVER_ERROR", status: 500 } });
}
