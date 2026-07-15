import { Client } from "@stomp/stompjs";

// Creates a STOMP-over-WebSocket connection to the backend.
export function createSignaling(onReady) {

    let connected = false;
    const pending = [];

    const client = new Client({
        brokerURL: "ws://localhost:8081/ws",
        reconnectDelay: 3000,
        onConnect: () => {
            connected = true;
            // Flush subscriptions requested before the connection was ready
            pending.forEach(item => {
                item.subscription = client.subscribe(item.destination, (frame) => {
                    item.callback(JSON.parse(frame.body));
                });
            });
            if (onReady) onReady();
        }
    });

    client.activate();

    return {

        subscribe(destination, callback) {

            if (connected) {
                const subscription = client.subscribe(destination, (frame) => {
                    callback(JSON.parse(frame.body));
                });
                return {
                    unsubscribe: () => subscription.unsubscribe()
                };
            }

            // Not connected yet - queue it
            const item = { destination, callback, subscription: null };
            pending.push(item);

            return {
                unsubscribe: () => {
                    if (item.subscription) item.subscription.unsubscribe();
                    const index = pending.indexOf(item);
                    if (index >= 0) pending.splice(index, 1);
                }
            };
        },

        send(destination, body) {
            client.publish({
                destination,
                body: JSON.stringify(body)
            });
        },

        disconnect() {
            client.deactivate();
        }
    };
}

export const RTC_CONFIG = {
    iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
};
