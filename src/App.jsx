import { useState, useEffect, useRef } from "react";
import "./App.css";
const App = () => {
  const [point, setPoint] = useState(0);
  const [inputValue, setInputValue] = useState(0);
  const [circles, setCircles] = useState([]);
  const [nextExpected, setNextExpected] = useState(1);
  const [time, setTime] = useState(0);
  const [isAuto, setIsAuto] = useState(false);
  const timerRef = useRef(null);
  const [status, setStatus] = useState("initial");

  const startGame = () => {
    const num = parseInt(inputValue);
    if (isNaN(num) || num <= 0) return;

    const newCircles = Array.from({ length: num }, (_, i) => ({
      id: i + 1,
      top: Math.random() * 85 + "%",
      left: Math.random() * 85 + "%",
      isFading: false,
      zIndex: num - i,
    }));
    setPoint(num);
    setCircles(newCircles);
    setNextExpected(1);
    setStatus("playing");
    setTime(0);
    setIsAuto(false);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTime((prev) => prev + 0.1);
    }, 100);
  };
  const handleCirclesClick = (id) => {
    if (status !== "playing") return;
    if (id === nextExpected) {
      setCircles((prev) =>
        prev.map((c) => (c.id === id ? { ...c, isFading: true } : c)),
      );
      setNextExpected((prev) => prev + 1);
      setTimeout(() => {
        setCircles((prev) => {
          const update = prev.filter((c) => c.id !== id);
          if (update.length === 0 && id === point) {
            setStatus("won");
            clearInterval(timerRef.current);
          }
          return update;
        });
      }, 2000);
    } else {
      setStatus("lost");
      clearInterval(timerRef.current);
    }
  };
  useEffect(() => {
    let autoTimer;
    if (isAuto && status === "playing" && nextExpected <= point) {
      autoTimer = setTimeout(() => {
        handleCirclesClick(nextExpected);
      }, 1000);
    }
    return () => clearTimeout(autoTimer);
  }, [isAuto, nextExpected, status]);

  return (
    <div className="container">
      <h1
        style={{
          color:
            status === "won" ? "green" : status === "lost" ? "red" : "black",
        }}
      >
        {status === "won"
          ? "ALL CLEARED"
          : status === "lost"
            ? "GAME OVER"
            : "LET'S PLAY"}
      </h1>
      <div className="controls">
        <div className="input-group">
          <span>Point:</span>
          <input
            type="number"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          ></input>
          <div className="input-group">
            <span>Time:</span>
            <span>{time.toFixed(1)}s</span>
          </div>
          <button onClick={startGame}>
            {status === "initial" ? "Play" : "Restart"}{" "}
          </button>
          <button onClick={() => setIsAuto(!isAuto)}>
            {" "}
            Auto Play{isAuto ? "OFF" : "ON"}
          </button>
        </div>
      </div>
      <div className={`play-area ${status === "lost" ? "game-over" : ""}`}>
        {circles.map((circle) => (
          <div
            key={circle.id}
            className={`circle ${circle.isFading ? "fading" : ""}`}
            style={{
              top: circle.top,
              left: circle.left,
              zIndex: circle.zIndex,
            }}
            onClick={() => handleCirclesClick(circle.id)}
          >
            {circle.id}
          </div>
        ))}
      </div>
    </div>
  );
};
export default App;
