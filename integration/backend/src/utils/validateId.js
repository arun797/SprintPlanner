export const parseId = (value) => {

    if (typeof value === "number") {
        if (!Number.isSafeInteger(value) || value <= 0) {
            return null;
        }
    } else if (typeof value === "string") {
        if (!/^[0-9]+$/.test(value)) {
            return null;
        }
    } else if (typeof value !== "bigint") {
        return null;
    }

    try {
        const id = BigInt(value);

        if (id <= 0n || id > 9223372036854775807n) {
            return null;
        }

        return id;

    } catch {
        return null;
    }
};