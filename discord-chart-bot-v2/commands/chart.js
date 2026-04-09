const { SlashCommandBuilder } = require('discord.js');
const puppeteer = require('puppeteer');

const symbols = {
  NQ: 'NASDAQ:NQ1!',
  ES: 'CME_MINI:ES1!',
  GC: 'COMEX:GC1!'
};

module.exports = {
  data: new SlashCommandBuilder()
    .setName('chart')
    .setDescription('Advanced chart')
    .addStringOption(o =>
      o.setName('symbol1').setDescription('First symbol').setRequired(true))
    .addStringOption(o =>
      o.setName('symbol2').setDescription('Second symbol (optional)').setRequired(false))
    .addStringOption(o =>
      o.setName('timeframe').setDescription('1,5,15,60,D').setRequired(false)),

  async execute(interaction) {
    const s1 = interaction.options.getString('symbol1').toUpperCase();
    const s2 = interaction.options.getString('symbol2');
    const tf = interaction.options.getString('timeframe') || '60';

    const symbol1 = symbols[s1] || s1;
    const symbol2 = s2 ? (symbols[s2.toUpperCase()] || s2.toUpperCase()) : null;

    await interaction.deferReply();

    const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
    const page = await browser.newPage();

    const chartUrl = symbol2
      ? `https://www.tradingview.com/chart/?symbol=${symbol1}&compare=${symbol2}&interval=${tf}`
      : `https://www.tradingview.com/chart/?symbol=${symbol1}&interval=${tf}`;

    await page.goto(chartUrl, { waitUntil: 'networkidle2' });
    await page.setViewport({ width: 1280, height: 720 });

    await new Promise(r => setTimeout(r, 4000));

    const img = await page.screenshot();

    await browser.close();

    await interaction.editReply({
      content: `Chart ${symbol2 ? `${s1} vs ${s2}` : s1} (${tf})`,
      files: [{ attachment: img, name: 'chart.png' }]
    });
  }
};