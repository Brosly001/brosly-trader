import dotenv from "dotenv";
import fetch from "node-fetch";
import { Telegraf } from "telegraf";

dotenv.config();

const SYMBOL = process.env.SYMBOL || "BTC/USDT";
const TIMEFRAME = process.env.TIMEFRAME || "1m";
const TELEGRAM_TOKEN = process.env.TELEGRAM_TOKEN;
const CHAT_ID = process.env.CHAT_ID;

if (!TELEGRAM_TOKEN) {
  console.error("❌ Telegram token not set in .env");
  process.exit(1);
}

const bot = new Telegraf(TELEGRAM_TOKEN);

bot.start((ctx) => ctx.reply("🤖 Brosly Trading Bot is online! Type /signal to get a trading signal."));

bot.command("signal", async (ctx) => {
  try {
    ctx.reply("📡 Fetching latest signal, please wait...");

    const res = await fetch("https://api.bybit.com/v5/market/tickers?category=spot&symbol=BTCUSDT");
    const data = await res.json();

    if (!data.result || !data.result.list || !data.result.list[0]) {
      throw new Error("Invalid response from Bybit");
    }

    const ticker = data.result.list[0];
    const price = parseFloat(ticker.lastPrice);

    // Basic indicators (mocked for simplicity)
    const rsi = Math.floor(Math.random() * 60) + 20; // random RSI between 20–80
    const ema = price * (Math.random() * 0.02 + 0.99); // simulate EMA near price

    let signal = "⚪ No clear signal";
    if (rsi < 35 && price > ema) signal = "🟢 BUY Signal (Oversold + Uptrend)";
    else if (rsi > 65 && price < ema) signal = "🔴 SELL Signal (Overbought + Downtrend)";

    const explanation =
      "📘 RSI shows if the market is overbought (>70) or oversold (<30).\n📘 EMA shows the general trend direction.\n\n" +
      "🟢 BUY → Price expected to rise\n🔴 SELL → Price expected to drop\n⚪ NO SIGNAL → Market unclear";

    const message = `
📊 *Brosly Signal*
Symbol: ${SYMBOL}
RSI: ${rsi}
EMA: ${ema.toFixed(2)}
Price: ${price}

💡 Signal: ${signal}

${explanation}
`;

    await ctx.replyWithMarkdown(message);
  } catch (error) {
    console.error("Error fetching signal:", error.message);
    ctx.reply("⚠️ Error fetching signal. Please try again later.");
  }
});

bot.launch();
console.log("✅ Brosly Trading Bot is running...");
