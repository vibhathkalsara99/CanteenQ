/*
 * CanteenQ backend · IN3510 Assignment 2
 * DO NOT MODIFY THIS FILE. The backend is complete. Your work is only in app/src/tasks/.
 *
 * Start:  npm start                      (port 8080)
 * Change: PORT=9000 PREP_SECONDS=30 npm start
 */

const os = require('node:os');
const { createApp } = require('./app');

const PORT = Number(process.env.PORT) || 8080;
const PREP_SECONDS = Number(process.env.PREP_SECONDS) || 60;

const { server } = createApp({ prepSeconds: PREP_SECONDS });

server.listen(PORT, () => {
  const lan = Object.values(os.networkInterfaces())
    .flat()
    .find((a) => a && a.family === 'IPv4' && !a.internal)?.address;
  console.log(`CanteenQ server on http://localhost:${PORT}`);
  if (lan) console.log(`From a phone on the same Wi-Fi: http://${lan}:${PORT}`);
  console.log(`Kitchen page: http://localhost:${PORT}/kitchen.html`);
  console.log(`Orders are ready after ${PREP_SECONDS} s`);
});
