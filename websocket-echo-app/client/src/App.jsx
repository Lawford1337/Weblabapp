// client/src/App.jsx
import { useState, useEffect, useRef } from 'react';
import './App.css';

function App() {
  const [messages, setMessages] = useState([]); // История сообщений
  const [inputValue, setInputValue] = useState(''); // Текущий ввод
  const [status, setStatus] = useState('Отключено'); // Статус соединения
  const socketRef = useRef(null); // Ссылка на WebSocket, чтобы он не терялся между рендерами

  useEffect(() => {
    // 1. Создаем соединение (Рукопожатие)
    const socket = new WebSocket('ws://localhost:8080');
    socketRef.current = socket;

    // 2. Обработка открытия соединения
    socket.onopen = () => {
      setStatus('Подключено');
      console.log('Соединение установлено');
    };

    // 3. Получение сообщений от сервера
    socket.onmessage = (event) => {
      const message = event.data;
      // Добавляем сообщение в список (предыдущие + новое)
      setMessages((prev) => [...prev, { text: message, sender: 'server' }]);
    };

    // 4. Обработка закрытия
    socket.onclose = () => {
      setStatus('Отключено');
      console.log('Соединение закрыто');
    };

    // 5. Обработка ошибок
    socket.onerror = (error) => {
      console.error('Ошибка WebSocket:', error);
      setStatus('Ошибка');
    };

    // Функция очистки: закрываем соединение при размонтировании компонента
    return () => {
      if (socket.readyState === 1) { // 1 = OPEN
        socket.close();
      }
    };
  }, []);

  const sendMessage = () => {
    if (inputValue.trim() && socketRef.current) {
      // Отправка данных на сервер
      socketRef.current.send(inputValue);
      
      // Добавляем свое сообщение в интерфейс для наглядности
      setMessages((prev) => [...prev, { text: inputValue, sender: 'me' }]);
      setInputValue('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') sendMessage();
  };

  return (
    <div className="container">
      <h1>WebSocket Echo Test</h1>
      <div className={`status ${status === 'Подключено' ? 'online' : 'offline'}`}>
        Статус: {status}
      </div>

      <div className="chat-window">
        {messages.map((msg, index) => (
          <div key={index} className={`message ${msg.sender}`}>
            <strong>{msg.sender === 'me' ? 'Вы' : 'Сервер'}:</strong> {msg.text}
          </div>
        ))}
        {messages.length === 0 && <p style={{color: '#888'}}>Нет сообщений...</p>}
      </div>

      <div className="input-area">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder="Введите сообщение..."
          disabled={status !== 'Подключено'}
        />
        <button onClick={sendMessage} disabled={status !== 'Подключено'}>
          Отправить
        </button>
      </div>
    </div>
  );
}

export default App;