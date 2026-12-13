const _ = require("lodash");

// Memoria temporal en el servidor web (no requiere MongoDB)
const accountsMemory = {};
const charactersMemory = {};

module.exports = app => {
    app.get("/api/ping", (req, res) => {
        return res.send("pong");
    });

    // LOGIN DIRECTO (Acepta cualquier usuario y contraseña)
    app.post("/api/login", (req, res) => {
        const name = (req.body.name || req.body.email || "Jugador").trim();
        const email = req.body.email || `${name.toLowerCase()}@ao.com`;
        const accountId = "acc_" + name.toLowerCase().replace(/[^a-z0-9]/g, "");

        if (!accountsMemory[accountId]) {
            accountsMemory[accountId] = {
                _id: accountId,
                accountId: accountId,
                name: name,
                email: email
            };
        }

        if (req.session) {
            req.session.account = accountsMemory[accountId];
        }

        return res.json(accountsMemory[accountId]);
    });

    // REGISTRO DIRECTO
    app.post("/api/register", (req, res) => {
        const name = (req.body.name || "Jugador").trim();
        const email = (req.body.email || `${name.toLowerCase()}@ao.com`).trim();
        const accountId = "acc_" + name.toLowerCase().replace(/[^a-z0-9]/g, "");

        accountsMemory[accountId] = {
            _id: accountId,
            accountId: accountId,
            name: name,
            email: email
        };

        if (req.session) {
            req.session.account = accountsMemory[accountId];
        }

        return res.json(accountsMemory[accountId]);
    });

    app.post("/api/logout", (req, res) => {
        if (req.session) req.session.account = null;
        return res.json({ ok: true });
    });

    app.get("/api/checkuserlogged", (req, res) => {
        if (req.session && req.session.account) {
            return res.json(req.session.account);
        }
        return res.json({});
    });

    // LISTAR PERSONAJES DE LA CUENTA
    app.get("/api/characters", (req, res) => {
        const idAccount = req.query.idAccount || (req.session && req.session.account && req.session.account._id);
        const list = Object.values(charactersMemory).filter(c => c.idAccount === idAccount);
        return res.json(list);
    });

    // CREAR PERSONAJE NUEVO
    app.post("/api/character", (req, res) => {
        const data = req.body || {};
        const idAccount = data.idAccount || (req.session && req.session.account && req.session.account._id) || "acc_jugador";
        const charId = "char_" + Date.now();

        const newChar = {
            _id: charId,
            idAccount: idAccount,
            name: (data.name || "Heroe").trim(),
            idClase: Number(data.idClase) || 1,
            idRaza: Number(data.idRaza) || 1,
            idGenero: Number(data.idGenero) || 1,
            idHead: Number(data.idHead) || 1,
            idBody: Number(data.idGenero) === 2 ? 2 : 1,
            idWeapon: 0,
            idShield: 0,
            idHelmet: 0,
            map: 1,
            posX: 50,
            posY: 50,
            level: 1,
            exp: 0,
            expNextLevel: 300,
            hp: 100,
            maxHp: 100,
            mana: 100,
            maxMana: 100,
            sta: 100,
            maxSta: 100,
            gold: 10000,
            attrFuerza: 18,
            attrAgilidad: 18,
            attrInteligencia: 18,
            attrConstitucion: 18,
            attrCarisma: 18,
            privileges: 1,
            dead: 0,
            criminal: 0,
            navegando: 0,
            items: [
                { idPos: 1, idItem: 2, cant: 1, equipped: 1 },
                { idPos: 2, idItem: 38, cant: 100, equipped: 0 },
                { idPos: 3, idItem: 37, cant: 100, equipped: 0 }
            ],
            spells: [
                { idPos: 1, idSpell: 2 },
                { idPos: 2, idSpell: 10 },
                { idPos: 3, idSpell: 23 }
            ]
        };

        charactersMemory[charId] = newChar;
        return res.json(newChar);
    });

    // OBTENER PERSONAJE (Usado por el servidor del juego al conectar)
    app.get("/api/character", (req, res) => {
        const { idAccount, idCharacter, email } = req.query;
        const acc = accountsMemory[idAccount] || {
            _id: idAccount || "acc_test",
            name: email ? email.split("@")[0] : "Tester",
            email: email || "test@ao.com"
        };

        let char = charactersMemory[idCharacter];
        if (!char) {
            char = Object.values(charactersMemory).find(c => c.idAccount === acc._id) || {
                _id: idCharacter || "char_default",
                idAccount: acc._id,
                name: acc.name,
                idClase: 1,
                idRaza: 1,
                idGenero: 1,
                idHead: 1,
                idBody: 1,
                idWeapon: 0,
                idShield: 0,
                idHelmet: 0,
                map: 1,
                posX: 50,
                posY: 50,
                level: 1,
                exp: 0,
                expNextLevel: 300,
                hp: 100,
                maxHp: 100,
                mana: 100,
                maxMana: 100,
                sta: 100,
                maxSta: 100,
                gold: 10000,
                attrFuerza: 18,
                attrAgilidad: 18,
                attrInteligencia: 18,
                attrConstitucion: 18,
                privileges: 1,
                dead: 0,
                criminal: 0,
                navegando: 0,
                items: [],
                spells: []
            };
        }

        return res.json({ account: acc, character: char });
    });

    // GUARDAR PERSONAJE EN MEMORIA
    app.put("/api/character_save/:idCharacter", (req, res) => {
        const id = req.params.idCharacter;
        if (charactersMemory[id]) {
            Object.assign(charactersMemory[id], req.body);
        }
        return res.json({ ok: true });
    });

    // RANKING
    app.get("/api/ranking/general", (req, res) => {
        return res.json(Object.values(charactersMemory));
    });
};

