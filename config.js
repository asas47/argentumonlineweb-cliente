exports.api = env => {
  let apiUrl = {    dev: "https://argentumonlineweb-servidor.onrender.com/api",
      production: "https://argentumonlineweb-servidor.onrender.com/api"
    };

return apiUrl[env];
};
