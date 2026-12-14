// The real Worker for tests/smoke/server.mjs, with the outside world replaced: its weather questions get fixed answers
// and every other outside address is refused, so no email can be sent and no outside service decides the result.
// Only that test starts it; the live Worker is worker/index.js and knows nothing of this file.
const values = (value) => ({ values: [{ validTime: `${new Date(Date.now() - 48 * 3600e3).toISOString().slice(0, 14)}00:00+00:00/P10D`, value }] });

/** One grid square, 1000 m up, with the same weather all week. Amounts are for the whole ten days: 10 mm of snow an hour. */
const GRID = () => ({
  updateTime: new Date().toISOString(),
  elevation: { value: 1000 },
  temperature: values(-10), apparentTemperature: values(-16),
  windSpeed: values(36), windGust: values(54), windDirection: values(270),
  skyCover: values(40), probabilityOfPrecipitation: values(70),
  quantitativePrecipitation: values(240), snowfallAmount: values(2400),
  visibility: values(8000), snowLevel: values(0), weather: values([]),
});

globalThis.fetch = async (input) => {
  const url = new URL(input instanceof Request ? input.url : input);
  if (url.host === 'api.weather.gov') {
    if (url.pathname.startsWith('/points/')) return Response.json({ properties: { forecastGridData: 'https://api.weather.gov/gridpoints/TEST/1,1' } });
    if (url.pathname.startsWith('/gridpoints/')) return Response.json({ properties: GRID() });
    if (url.pathname.startsWith('/alerts/')) return Response.json({ features: [] });
  }
  console.log(`outside request refused: ${url.origin}${url.pathname}`);
  return new Response('refused by the test', { status: 503 });
};

export * from '../../worker/index.js';
export { default } from '../../worker/index.js';
