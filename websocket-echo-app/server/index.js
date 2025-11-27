// server/index.js
const WebSocket = require('ws');

// Создаем сервер на порту 8080
const wss = new WebSocket.Server({ port: 8080 });

console.log('Сервер запущен на порту 8080');

wss.on('connection', (ws) => {
  console.log('Новый клиент подключен');

  // Обработка получения сообщения от клиента
  ws.on('message', (message) => {
    console.log(`Получено: ${message}`);
    
    // ЭХО: Отправляем то же самое сообщение обратно клиенту
    // Важно: message может прийти как буфер, поэтому преобразуем в строку
    ws.send(message.toString());
  });

  // Обработка закрытия соединения
  ws.on('close', () => {
    console.log('Клиент отключился');
  });

  // Обработка ошибок
  ws.on('error', (error) => {
    console.error('Ошибка WebSocket:', error);
  });
});