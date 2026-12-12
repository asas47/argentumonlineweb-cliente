exports.api = env => {
  let apiUrl = {
    dev: "http://localhost:3000/api",
    production: "https://onrender.com"
  };

  return apiUrl[env];
};
