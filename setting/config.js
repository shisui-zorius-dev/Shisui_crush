const fs = require('fs');

global.owner = ["242068570352", "242053323191"]; // Numéro du propriétaire
global.footer = "⃟D҇e҇n҇t҇s҇u҇-҇B҇u҇g҇🩸҇⃝♞ - V17.0"; // Section pied de page
global.status = true; // Mode "self/public" du bot
global.prefa = ['.', '😈'];
global.xprefix = '.', '', '!', '?';
global.gambar = "https://files.catbox.moe/la57z2.jpg";
global.OWNER_NAME = "@Natsu_or_Dentsu";
global.DEVELOPER = ["6405611529"];
global.BOT_NAME = "⃟D҇e҇n҇t҇s҇u҇-҇B҇u҇g҇🩸҇⃝♞";
global.botName = "⃟D҇e҇n҇t҇s҇u҇-҇B҇u҇g҇🩸҇⃝♞";
global.botname = "⃟D҇e҇n҇t҇s҇u҇-҇B҇u҇g҇🩸҇⃝♞";
global.version = "V17.0";
global.bankowner = "Dentsuproject";
global.creatorName = "natsu";
global.ownernumber = '242065141056'; // Numéro du créateur
global.antilink = true;
global.location = "Congo, Brazzaville";

global.author = "⃟D҇e҇n҇t҇s҇u҇-҇B҇u҇g҇🩸҇⃝♞";
global.themeemoji = '🦠';
global.wagc = 'https://chat.whatsapp.com/EdSZ4qo8tcw0vb5N5KG6G6?s=cl&p=a&iam=2';
global.thumbnail = 'https://files.catbox.moe/la57z2.jpg';
global.richpp = 'https://files.catbox.moe/la57z2.jpg';
global.packname = "Sticker by ⃟D҇e҇n҇t҇s҇u҇-҇B҇u҇g҇🩸҇⃝♞";
global.creator = "242065141056@s.whatsapp.net";
global.ownername = 'NATSUorDENTSU';
global.onlyowner = `Sorry, this command is restricted to the bot owners.`;
global.database = `To be added to the database, contact the owner.`;

global.mess = {
  wait: "```Please wait... Processing```",
  success: "✅ Success!",
  on: "⃟D҇e҇n҇t҇s҇u҇-҇B҇u҇g҇🩸҇⃝♞ V17.0 is online.",
  prem: "PREMIUM ONLY. Add your number to the database to use this.",
  off: "Disabled.",
  query: {
    text: "Please provide the missing text.",
    link: "Please provide a valid link.",
  },
  error: {
    fitur: "Sorry, something went wrong while running this feature.",
  },
  only: {
    group: "Sorry, this command only works in groups.",
    private: "Sorry, this command only works in private chat.",
    owner: "Sorry, this command is restricted to the owner of ⃟D҇e҇n҇t҇s҇u҇-҇B҇u҇g҇🩸҇⃝♞.",
    admin: "Sorry, this command is for group admins only.",
    badmin: "Sorry, the bot must be a group admin to run this command.",
    premium: "This feature is for Premium members only.",
  }
};

global.hituet = 0;
global.autoRecording = false;
global.autoTyping = false;
global.autorecordtype = false;
global.autoread = false;
global.autobio = false;
global.anti92 = false;
global.autoswview = true;

let file = require.resolve(__filename);
require('fs').watchFile(file, () => {
  require('fs').unwatchFile(file);
  console.log('\x1b[0;32m' + __filename + ' \x1b[1;32mmis à jour !\x1b[0m');
  delete require.cache[file];
  require(file);
});
