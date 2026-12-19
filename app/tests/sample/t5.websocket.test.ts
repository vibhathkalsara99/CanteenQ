// Sample test for Task 5. Run: npm test
// Starts the real CanteenQ server inside the test (run `npm install` in ../server first).
import { connectChat, type ChatMessage } from '../../src/tasks/websocket';
import { startServer, useNodeWebSocket, waitFor, type TestServer } from '../helpers';

let server: TestServer;
beforeAll(useNodeWebSocket);
beforeEach(async () => {
  server = await startServer();
});
afterEach(() => server.close());

test('Task 5: a sent message is pushed back by the server', async () => {
  const received: ChatMessage[] = [];
  const chat = connectChat(server.wsUrl, (m) => received.push(m));
  await new Promise((r) => setTimeout(r, 300)); // wait for the connection to open
  chat.send('No onions please');
  await waitFor(() => received.length > 0);
  expect(received[0]).toMatchObject({ type: 'chat', from: 'student', text: 'No onions please' });
  chat.close();
});
