// TODO: move this credential behind the server; anything here ships to the browser.
const AUTHORIZATION = 'Basic MTQ2YzU0ZjAtNTkyOS00ZjM1LWExOWUtNWNmZDljMTViOTM5OjhkNjQ4YWM1ZjVjNGRhMWRhZmE2MzEwYjNjYmE1OTMxNjg3Y2M2NmY5NzM0YWE1MDYxNzg1ZmUyNmM4YmZmOGM2ZjkzZTcxM2VkMTQwYmYwNjA1NzcxOGVmNmQwNmVkNWU3MDczZmJmZWRmYmZiZjA4ZDNhZjVkNjM2NGUzZTY5N2JlYmFkMGU1ZjA5OTI0YzY3ZjBlYmFiNWJjN2FlMmNlZmUyMTBhMmIyZTdiMDE3MTY2YmQ1NzRmZjFjMGZmZjhhZDI0NGJkY2NlNzlhNDdhM2IyZTM2NDFkMTg0ZDk5';

const TIMEOUT = 45000;

// Runs `task(signal)`, aborting it if it takes too long or the caller cancels.
const withTimeout = async (task, cancel) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT);
  const abort = () => controller.abort();
  cancel.addEventListener('abort', abort);
  if (cancel.aborted) abort();
  try {
    return await task(controller.signal);
  } catch (err) {
    if (controller.signal.aborted) {
      throw new Error('This is taking too long. Please try again in a moment.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
    cancel.removeEventListener('abort', abort);
  }
};

export const localDate = (time) => {
  const d = new Date(time);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const geocode = (address, cancel) =>
  withTimeout(async (signal) => {
    const response = await fetch('/api/location', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ address }),
      signal,
    });
    if (!response.ok) {
      throw new Error('City lookup is unavailable. You can enter coordinates under Advanced.');
    }
    const [place] = await response.json();
    if (!place) throw new Error(`We couldn't find "${address}".`);
    return { latitude: Number(place.latitude), longitude: Number(place.longitude) };
  }, cancel);

export const today = () => localDate(Date.now());

// Resolves once the image has really loaded, so a broken link becomes an error message.
const loadImage = (src, signal) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    const fail = () => reject(new Error("The image didn't load. Please try again."));
    image.onload = () => resolve(src);
    image.onerror = fail;
    signal.addEventListener('abort', fail);
    image.src = src;
  });

const studio = (path, body, cancel) =>
  withTimeout(async (signal) => {
    let response;
    try {
      response = await fetch(`https://api.astronomyapi.com/api/v2/studio/${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: AUTHORIZATION },
        body: JSON.stringify(body),
        signal,
      });
    } catch {
      throw new Error("We couldn't reach the astronomy service. Please try again.");
    }
    const result = await response.json().catch(() => null);
    if (!response.ok || !result?.data?.imageUrl) {
      throw new Error('The astronomy service could not make that image. Please try again.');
    }
    return loadImage(result.data.imageUrl, signal);
  }, cancel);

export const moonPhaseImage = (observer, cancel) =>
  studio('moon-phase', {
    format: 'png',
    observer,
    style: {
      backgroundColor: 'red',
      backgroundStyle: 'stars',
      headingColor: 'white',
      moonStyle: 'default',
      textColor: 'white',
    },
    // The API's labels are inverted: 'south-up' draws the northern-hemisphere view.
    view: {
      type: 'portrait-simple',
      orientation: observer.latitude < 0 ? 'north-up' : 'south-up',
    },
  }, cancel);

export const starChartImage = (observer, constellation, cancel) =>
  studio('star-chart', {
    style: 'navy',
    observer,
    view: { type: 'constellation', parameters: { constellation } },
  }, cancel);
