// The real Worker on the runner's own machine for the watch and phone video, with the outside world replaced: no email,
// no payments, no outside addresses. Its weather is made up (calm, clear, -6 C).
const values = (value) => ({ values: [{ validTime: `${new Date(Date.now() - 48 * 3600e3).toISOString().slice(0, 14)}00:00+00:00/P10D`, value }] });
const GRID = () => ({
  updateTime: new Date().toISOString(), elevation: { value: 1000 },
  temperature: values(-6), apparentTemperature: values(-9), windSpeed: values(10), windGust: values(18), windDirection: values(270),
  skyCover: values(10), probabilityOfPrecipitation: values(0), quantitativePrecipitation: values(0), snowfallAmount: values(0),
  visibility: values(16000), snowLevel: values(0), weather: values([]),
});
globalThis.fetch = async (input) => {
  const url = new URL(input instanceof Request ? input.url : input);
  if (url.host === 'api.weather.gov') {
    if (url.pathname.startsWith('/points/')) return Response.json({ properties: { forecastGridData: 'https://api.weather.gov/gridpoints/TEST/1,1' } });
    if (url.pathname.startsWith('/gridpoints/')) return Response.json({ properties: GRID() });
    if (url.pathname.startsWith('/alerts/')) return Response.json({ features: [] });
  }
  return new Response('refused', { status: 503 });
};
export * from '../../worker/index.js';
export { default } from '../../worker/index.js';
