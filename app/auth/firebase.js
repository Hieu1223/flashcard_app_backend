var admin = require("firebase-admin");

var serviceAccount = require(process.env.FIREBASE_SERVICE_ACCOUNT_PATH);


admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});


async function createCustomToken() {
  const uid = "77uYALehYzfZLxSagq6bmUlAWqh1"; // any test UID
  const customToken = await admin.auth().createCustomToken(uid);
  console.log("Custom Token:", customToken);
}


module.exports = admin
