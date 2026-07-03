import db from "./db.js";
import crypto from "crypto";


export default function UserDao() {

    this.getUserById = (uID) => {
        return new Promise((resolve, reject) => {
            const query = 'SELECT * FROM users WHERE uID=?';
            db.get(query, [uID], (err, row) => {
                if (err) {
                    reject(err);
                } else if (row === undefined) {
                    resolve({error: `User ${uID} not found`});
                } else {
                    resolve(row);
                }
            });
        });
    };

    this.getUserByCredentials = (username, password) => {
        return new Promise((resolve, reject) => {
            const sql = 'SELECT * FROM users WHERE username=?';
            db.get(sql, [username], (err, row) => {
                if (err) {
                    reject(err);
                } else if (row === undefined) {
                    resolve(false);
                } else {
                    const user = { uID: row.uID, username: row.username };

                    // Check the hashes with an async call, this operation may be CPU-intensive
                    crypto.scrypt(password, row.salt, 32, function (err, hashedPassword) { // WARN: it is 64 and not 32
                        if (err) reject(err);
                        if (!crypto.timingSafeEqual(Buffer.from(row.hash, 'hex'), hashedPassword)) // WARN: it is hash and not password
                            resolve(false);
                        else
                            resolve(user);
                    });
                }
            });
        });
    }

    this.getTopScores = () => {
        return new Promise((resolve,reject) => {
            const sql = `SELECT users.* FROM users
            ORDER BY users.topScore DESC`;
            db.all(sql, [], (err, rows) => {
                if(err){
                  reject(err);
                } else {
                    const scores = rows.map((s) => ({ uID: s.uID, username: s.username, topScore: s.topScore }));
                    resolve(scores);
                }
            });
        })
    }

    this.updateTopScore = (uID, topScore) => {
        return new Promise((resolve, reject) => {
            const query = 'UPDATE users SET topScore = ? WHERE uID = ?';

            db.run(query, [topScore, uID], function (err) {
                if (err) {
                    reject(err);
                } else if (this.changes === 0) {
                    resolve({error: `User ${uID} not found`});
                } else {
                    resolve({ success: true });
                }
            });
        });
    }

}