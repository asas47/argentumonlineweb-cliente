const tokenAuth = "Bearer token";

class CharacterController {
    constructor(characterService, accountService) {
        this.characterService = characterService;
        this.accountService = accountService;
    }

    async getCharacter(req, res, next) {
        const { idAccount, idCharacter, email } = req.query;
        const { authorization } = req.headers;

        if (authorization != tokenAuth) {
            return res.json({ err: true });
        }

        try {
            const account = await this.accountService.getAccount({
                _id: idAccount,
                email
            });

            let character = {};

            if (idCharacter) {
                character = await this.characterService.getCharacter({
                    _id: idCharacter,
                    idAccount
                });
            }

            res.json({ account, character });
        } catch (e) {
            res.json({ err: true, message: e.message });
        }
    }

    async saveCharacter(req, res) {
        if (req.headers.authorization !== tokenAuth) {
            return res.status(401).json({ error: true, message: "No autorizado." });
        }
        const { idCharacter } = req.params;

        const character = await this.characterService.updateCharacter(
            idCharacter,
            req.body
        );

        res.json(character);
    }


    async createCharacter(req, res) {
        try {
            if (!req.user || !req.user.accountId) {
                return res.status(401).json({ error: true, message: "Tenés que iniciar sesión." });
            }

            const name = String(req.body.name || "").trim();
            const idClase = Number(req.body.idClase);
            const idRaza = Number(req.body.idRaza);
            const idGenero = Number(req.body.idGenero);
            const idHead = Number(req.body.idHead);
            const idBody = Number(req.body.idBody);
            const allowedClasses = [1, 2, 3, 4, 8, 9];

            if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñ]{3,16}$/.test(name)) {
                return res.status(400).json({ error: true, message: "El nombre debe tener entre 3 y 16 letras, sin espacios ni símbolos." });
            }
            if (!allowedClasses.includes(idClase)) {
                return res.status(400).json({ error: true, message: "La clase seleccionada no está permitida." });
            }
            if (![1, 2, 3, 4, 5].includes(idRaza) || ![1, 2].includes(idGenero) || !Number.isFinite(idHead) || !Number.isFinite(idBody)) {
                return res.status(400).json({ error: true, message: "La raza, género o apariencia no son válidos." });
            }

            const existing = await this.characterService.getCharacter({ name: new RegExp("^" + name + "$", "i") });
            if (existing) {
                return res.status(409).json({ error: true, message: "Ese nombre ya está ocupado." });
            }

            const character = await this.characterService.addCharacter({
                idAccount: String(req.user.accountId), name, idClase, idRaza, idGenero, idHead, idBody,
                map: 1, posX: 50, posY: 50, gold: 0, idWeapon: 0, idShield: 0, idHelmet: 0,
                idLastHead: 0, idLastBody: 0, idLastHelmet: 0, idLastWeapon: 0, idLastShield: 0,
                idItemWeapon: 0, idItemBody: 0, idItemShield: 0, idItemHelmet: 0,
                spellsAcertados: 0, spellsErrados: 0, hp: 100, maxHp: 100, mana: 100, maxMana: 100,
                muerto: false, minHit: 1, maxHit: 3, attrFuerza: 18, attrAgilidad: 18,
                attrInteligencia: 18, attrConstitucion: 18, privileges: 0, countKilled: 0, countDie: 0,
                exp: 0, expNextLevel: 300, level: 1, dead: false, criminal: false, navegando: false,
                npcMatados: 0, ciudadanosMatados: 0, criminalesMatados: 0, fianza: 0, connected: false,
                items: [], spells: []
            });

            return res.status(201).json({ error: false, character });
        } catch (e) {
            return res.status(500).json({ error: true, message: "No se pudo crear el personaje." });
        }
    }

    async getRankingGeneral(req, res, next) {
        const ranking = await this.characterService.getRankingGeneral();

        res.json(ranking);
    }

    async getCharactersByAccountId(req, res, next) {
        if (req.user) {
            const characters = await this.characterService.getCharactersByAccountId(
                req.user.accountId
            );

            res.json(characters);
        } else {
            res.json({});
        }
    }
}

module.exports = CharacterController;
