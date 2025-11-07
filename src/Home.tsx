import { useEffect, useRef } from "react";
import useWebSocket from "react-use-websocket";
import throttle from 'lodash.throttle';
import { Cursor } from "./components/Cursor";

type UserState = {
    x: number;
    y: number;
};

type Users = {
    [uuid: string]: {
        state: UserState;
    };
};

const renderCursors = (users: any) => {
    return Object.keys(users).map(uuid => {
        const user = users[uuid];

        return (
            <Cursor key={uuid} point={[user.state.x, user.state.y]} />
        )
    })
}

const Home = ({ username }: { username: string }) => {
    const WS_URL = 'wss://live-cursor-app-nkds-backend.onrender.com' // 'ws://localhost:8000';
    const { sendJsonMessage, lastJsonMessage } = useWebSocket(WS_URL, {
        queryParams: { username }
    });

    const THROTTLE = 50;
    const sendJsonMessageThrottled = useRef(throttle(sendJsonMessage, THROTTLE));

    useEffect(() => {
        // ask the server to send everyone's state the second we load the component
        sendJsonMessage({
            x: 0,
            y: 0
        });

        window.addEventListener("mousemove", e => {
            sendJsonMessageThrottled.current({
                x: e.clientX,
                y: e.clientY
            })
        });
    }, []);

    if (lastJsonMessage) {
        return (
            <>
                {renderCursors(lastJsonMessage)}
            </>
        )
    }

    return (
        <div>Hello, {username}</div>
    )
}

export default Home