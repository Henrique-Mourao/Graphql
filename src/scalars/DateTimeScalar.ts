import { GraphQLScalarType, Kind } from 'graphql';

function tryParseDate(value: string): Date | null {
    if (typeof value !== 'string') return null;

    // Try direct parse (ISO)
    let d = new Date(value);
    if (!isNaN(d.getTime())) return d;

    // Try replacing space with 'T' (e.g. "2026-05-11 08:00:00" -> "2026-05-11T08:00:00")
    const t = value.replace(' ', 'T');
    d = new Date(t);
    if (!isNaN(d.getTime())) return d;

    // Try appending Z (UTC)
    d = new Date(t + 'Z');
    if (!isNaN(d.getTime())) return d;

    return null;
}

const DateTimeScalar = new GraphQLScalarType({
    name: 'DateTime',
    description:
        'DateTime scalar that accepts ISO-8601 strings or space-separated date/time like "YYYY-MM-DD HH:MM:SS" and serializes as ISO string',
    serialize(value: unknown) {
        if (value instanceof Date) {
            return value.toISOString();
        }
        if (typeof value === 'string' || typeof value === 'number') {
            const d = tryParseDate(String(value));
            if (d) return d.toISOString();
        }
        throw new TypeError(`DateTime cannot be serialized from value: ${String(value)}`);
    },
    parseValue(value: unknown) {
        if (typeof value === 'string') {
            const d = tryParseDate(value);
            if (d) return d;
            throw new TypeError(`DateTime cannot represent an invalid date-time-string ${value}.`);
        }
        throw new TypeError(`DateTime cannot represent non-string value: ${typeof value}`);
    },
    parseLiteral(ast) {
        if (ast.kind !== Kind.STRING) {
            throw new TypeError(`DateTime can only parse string values, got: ${ast.kind}`);
        }
        const value = ast.value as string;
        const d = tryParseDate(value);
        if (d) return d;
        throw new TypeError(`DateTime cannot represent an invalid date-time-string ${value}.`);
    },
});

export default DateTimeScalar;
