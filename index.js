const express = require('express');
const mysql = require('mysql2');
const app = express();
const cors = require('cors');

app.use(cors());

app.use(express.json()); // Middleware para leer JSON desde Postman

const port = 3000;

// Conexión al servidor MySQL
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '', // agrega tu contraseña si tu MySQL la tiene
  database: 'test',
});

// --- RUTA PARA REGISTRO ---
app.post('/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;

    // Validación básica
    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Faltan datos: nombre, email o contraseña' });
    }

    // Inserta usuario
    const [rows] = await pool
      .promise()
      .query('INSERT INTO `usuarios` (email, password, nombre) VALUES (?, ?, ?)', [email, password, name]);

    if (rows.affectedRows > 0) {
      res.json({ message: 'Registro exitoso' });
    } else {
      res.status(500).json({ error: 'No se pudo registrar el usuario' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

// --- RUTA PARA LOGIN ---
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validación básica
    if (!email || !password) {
      return res.status(400).json({ error: 'Faltan email o contraseña' });
    }

    const [rows] = await pool
      .promise()
      .query('SELECT `id`, `email`, `password` FROM `usuarios` WHERE email = ? AND password = ?', [
        email,
        password,
      ]);

    if (rows.length > 0) {
      res.status(200).json({ message: 'Login Successful', user: rows[0] });
    } else {
      res.status(401).json({ error: 'Credenciales inválidas' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

app.listen(port, () => {
  console.log(`✅ Server running on http://localhost:${port}`);
  console.log('Recuerda que la tabla usuarios debe tener la columna nombre (VARCHAR)');
});
