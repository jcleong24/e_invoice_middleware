import z from "zod";

const squareConfigSchema = z.object({
    SQUARE_ENV: z.enum(["sandbox", "production"]).default("sandbox"),
    SQUARE_ACCESS_TOKEN: z.string().min(1),
    SQUARE_API_VERSION: z.string().min(1),
    SQUARE_LOCATION_IDS: z.string().min(1),
    SQUARE_LOOKBACK_MINUTES: z.coerce.number().int().nonnegative().default(5),
    SQUARE_SELLER_NAME: z.string().min(1),
    SQUARE_SELLER_TAX_ID: z.string().min(1),
   });

export interface SquareConfig {
    environment: "sandbox" | "production";
    accessToken: string;
    apiVersion: string;
    locationIds: string[];
    lookbackMinutes: number;
    sellerName: string;
    sellerTaxId: string;
}

export function readSquareConfig(
    env: NodeJS.ProcessEnv = process.env): SquareConfig {
    const parsed = squareConfigSchema.parse(env);

    return {
        environment: parsed.SQUARE_ENV,
        accessToken: parsed.SQUARE_ACCESS_TOKEN,
        apiVersion: parsed.SQUARE_API_VERSION,
        locationIds: parsed.SQUARE_LOCATION_IDS.split(",").map((value) => value.trim()).filter(Boolean),
        lookbackMinutes: parsed.SQUARE_LOOKBACK_MINUTES,
        sellerName: parsed.SQUARE_SELLER_NAME,
        sellerTaxId: parsed.SQUARE_SELLER_TAX_ID,
    }
}
