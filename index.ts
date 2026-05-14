import { definePluginEntry } from "openclaw/plugin-sdk/plugin-entry";
import { Type } from "@sinclair/typebox";

// ─── Exchange Rate Tool ────────────────────────────────────────────

const EXCHANGE_API = "https://open.er-api.com/v6/latest";

async function fetchExchangeRate(
  from: string,
  to: string,
): Promise<{ rate: number; date: string }> {
  const url = `${EXCHANGE_API}/${from.toUpperCase()}`;
  const resp = await fetch(url);
  if (!resp.ok) {
    throw new Error(`Exchange rate API returned ${resp.status}`);
  }
  const data = (await resp.json()) as {
    result: string;
    time_last_update_utc: string;
    rates: Record<string, number>;
  };
  if (data.result !== "success") {
    throw new Error("Exchange rate API returned non-success");
  }
  const rate = data.rates[to.toUpperCase()];
  if (rate === undefined) {
    throw new Error(`Currency "${to.toUpperCase()}" not found`);
  }
  return { rate, date: data.time_last_update_utc };
}

// ─── Crypto Price Tool ─────────────────────────────────────────────

const COINGECKO_API = "https://api.coingecko.com/api/v3";

async function fetchCryptoPrice(coinId: string, vsCurrency: string) {
  const url = `${COINGECKO_API}/simple/price?ids=${encodeURIComponent(coinId)}&vs_currencies=${encodeURIComponent(vsCurrency)}&include_24hr_change=true&include_last_updated_at=true`;
  const resp = await fetch(url, {
    headers: { Accept: "application/json" },
  });
  if (!resp.ok) {
    throw new Error(`CoinGecko API returned ${resp.status}`);
  }
  const data = (await resp.json()) as Record<
    string,
    Record<string, number>
  >;
  if (!data[coinId]) {
    throw new Error(`Coin "${coinId}" not found on CoinGecko`);
  }
  return data[coinId];
}

function formatPercent(v: number): string {
  const sign = v >= 0 ? "+" : "";
  return `${sign}${v.toFixed(2)}%`;
}

// ─── Plugin Entry ──────────────────────────────────────────────────

export default definePluginEntry({
  id: "finance-tools",
  name: "Finance Tools",
  description:
    "AI Agent tools for financial data: exchange rates and cryptocurrency prices",

  register(api) {
    // ── exchange_rate ──────────────────────────────────────────
    api.registerTool({
      name: "exchange_rate",
      description:
        "Get the latest exchange rate between two currencies. " +
        "Example: from=USD, to=CNY returns how many CNY per 1 USD. " +
        "Supports 160+ fiat currencies via open.er-api.com.",
      parameters: Type.Object({
        from: Type.String({
          description:
            "Source currency code (e.g. USD, EUR, CNY, JPY, GBP)",
        }),
        to: Type.String({
          description:
            "Target currency code (e.g. USD, EUR, CNY, JPY, GBP)",
        }),
      }),
      async execute(_id, params) {
        const { from, to } = params as { from: string; to: string };
        const { rate, date } = await fetchExchangeRate(from, to);

        return {
          content: [
            {
              type: "text",
              text:
                `Exchange Rate: 1 ${from.toUpperCase()} = ${rate.toFixed(4)} ${to.toUpperCase()}\n` +
                `Last updated: ${date}`,
            },
          ],
        };
      },
    });

    // ── crypto_price ───────────────────────────────────────────
    api.registerTool({
      name: "crypto_price",
      description:
        "Get the latest price of a cryptocurrency in any fiat currency. " +
        "Uses CoinGecko API (free, no key required). " +
        "Common coin IDs: bitcoin, ethereum, solana, dogecoin, ripple, cardano. " +
        "Returns current price, 24h change percentage, and last update time.",
      parameters: Type.Object({
        coin_id: Type.String({
          description:
            "CoinGecko coin ID. Common ones: bitcoin, ethereum, solana, dogecoin, ripple, cardano, polkadot, avalanche-2, chainlink, uniswap, litecoin, shiba-inu",
        }),
        vs_currency: Type.String({
          description:
            "Fiat currency code. Default: usd. Examples: usd, cny, eur, jpy, gbp, krw",
        }),
      }),
      async execute(_id, params) {
        const { coin_id, vs_currency } = params as {
          coin_id: string;
          vs_currency: string;
        };
        const data = await fetchCryptoPrice(coin_id, vs_currency);

        const currency = vs_currency.toLowerCase();
        const price = data[currency];
        const change24h = data[`${currency}_24h_change`] as
          | number
          | undefined;
        const updatedAt = data["last_updated_at"] as number | undefined;

        const timestamp = updatedAt
          ? new Date(updatedAt * 1000).toISOString()
          : "N/A";
        const changeStr =
          change24h !== undefined ? ` (24h: ${formatPercent(change24h)})` : "";

        return {
          content: [
            {
              type: "text",
              text:
                `${coin_id.toUpperCase()} price: ${price.toLocaleString()} ${currency.toUpperCase()}${changeStr}\n` +
                `Last updated: ${timestamp}`,
            },
          ],
        };
      },
    });
  },
});
