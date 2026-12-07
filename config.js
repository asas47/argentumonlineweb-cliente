exports.api = env => {
  let apiUrl = {
    dev: "http://localhost:3000/api",
    
production: "https://argentumonlineweb-cliente.onrender.com/api"
};

  return apiUrl[env];
};
