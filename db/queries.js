const pool = require("./pool");

async function getMessages() {
  const { rows } = await pool.query("SELECT * FROM messages");

  return rows;
}

async function getMessage(id) {
  const { rows } = await pool.query("SELECT * FROM messages WHERE id = $1", [
    id,
  ]);

  return rows[0];
}

async function createMessage(message) {
  await pool.query("INSERT INTO messages (text, username) VALUES ($1, $2)", [
    message.text,
    message.username,
  ]);
}

module.exports = {
  getMessages,
  getMessage,
  createMessage,
};
