import type { SquareConfig } from "./square.config";
import type { SquareSearchOrdersResponse } from "./square.types";

export class SquareHttpClient {
  private readonly baseUrl: string;

  constructor(private readonly config: SquareConfig) {
    this.baseUrl =
      config.environment === "sandbox"
        ? "https://connect.squareupsandbox.com/v2"
        : "https://connect.squareup.com/v2";
  }

  private get headers(): HeadersInit {
    return {
      Authorization: `Bearer ${this.config.accessToken}`,
      "Square-Version": this.config.apiVersion,
      "Content-Type": "application/json",
    };
  }

  async listLocations(signal?: AbortSignal): Promise<unknown> {
    const response = await fetch(`${this.baseUrl}/locations`, {
      method: "GET",
      headers: this.headers,
      signal,
    });

    if (!response.ok) {
      throw new Error(
        `Square ListLocations failed: ${response.status} ${response.statusText}`,
      );
    }

    return response.json();
  }

  async searchOrders(
    body: Record<string, unknown>,
    signal?: AbortSignal,
  ): Promise<SquareSearchOrdersResponse> {
    const response = await fetch(`${this.baseUrl}/orders/search`, {
      method: "POST",
      headers: this.headers,
      body: JSON.stringify(body),
      signal,
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(
        `Square SearchOrders failed: ${response.status} ${response.statusText} - ${errorBody}`,
      );
    }

    return response.json() as Promise<SquareSearchOrdersResponse>;
  }
}
