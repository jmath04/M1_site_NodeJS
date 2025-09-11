const express = require('express');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const path = require('path');

const app = express();

const users = [
    {
        username: 'joao',
        password: '123'
    }
];

app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'front')));
app.use(session({
    secret: "xiu", 
    saveUninitialized: false,
    resave: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24 * 3,
        secure: false, 
        httpOnly: true
    }
}));

app.listen(3000, () => {
    console.log('Servidor rodando na porta 3000!');
});

app.get('/', function (req, res) {
    if (req.session.user) {
        return res.redirect('/logado');
    }
    res.sendFile(path.join(__dirname, 'front', 'index.html'));
});

//app.use(express.static(path.join(__dirname,'front')));

app.post('/login', function (req, res) {
    const { username, password, manter } = req.body;
    const user = users.find(u => u.username === username);

    if (user && user.password === password) {
        if (manter === "1") {
            req.session.user = { username: user.username };
        } else {
            res.cookie('currentUser', user.username, { maxAge: 1000 * 60 * 5 });
        }
        return res.redirect('/logado');
    } else {
        res.redirect('/');
    }
});

app.get('/logado', (req, res) => {
    if (req.session.user || req.cookies.currentUser) {
        res.sendFile(path.join(__dirname, 'front', 'logado.html'));
    } else {
        res.redirect('/');
    }
});


app.get('/get-username', (req, res) => {
    if (req.session.user) {
        res.json({ username: req.session.user.username });
    } else if (req.cookies.currentUser) {
        res.json({ username: req.cookies.currentUser });
    } else {
        res.status(401).json({ error: 'Usuário não autenticado' });
    }
});

app.get('/logout', (req, res) => {
    res.clearCookie('currentUser');
    req.session.destroy(err => {
        if (err) {
            return res.status(500).send('Não foi possível fazer logout.');
        }
         res.redirect('/');
    });
});