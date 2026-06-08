import "reflect-metadata";

import path from 'node:path';

import { ApolloServer } from "apollo-server";
import { buildSchema } from "type-graphql";
import { AppointmentsResolver } from "./resolvers/appointments-resolver";
import DateTimeScalar from "./scalars/DateTimeScalar";

async function bootstrap() {
    const schema = await buildSchema({
        resolvers: [AppointmentsResolver],
        emitSchemaFile: path.resolve(__dirname, 'schema.gql'),
        scalarsMap: [
            {
                type: Date,
                scalar: DateTimeScalar,
            },
        ],
    });

    const server = new ApolloServer({
        schema,
    })

    const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 4000;
    try {
        const { url } = await server.listen({ port });
        console.log(`Server ready at ${url}`);
    } catch (err: any) {
        if (err && err.code === 'EADDRINUSE') {
            console.error(`Port ${port} is already in use. Set another port with PORT env var or stop the occupying process.`);
        }
        throw err;
    }
}

bootstrap().catch(console.error);
