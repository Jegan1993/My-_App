const BACKEND_URL_API = import.meta.env.VITE_API_BACKEND_URL;
const StaginFrontendUrl = import.meta.env.VITE_STAGING_FRONTEND_URL;
const STAGINGBACKEND_URL_API = import.meta.env.VITE_STAGING_BACKEND_URL;
const LIVE_FRONTEND_URL = import.meta.env.VITE_LIVE_FRONTEND_URL;
const LIVE_BACKEND_URL_API = import.meta.env.VITE_LIVE_BACKEND_URL;

let config = {};
let environment = "";

if (environment == "local") {
  config = {
    frontendurl: "",
    backendurl: BACKEND_URL_API,
  };
} else if (environment == "staging") {
  config = {
    frontendurl: StaginFrontendUrl,
    backendurl: STAGINGBACKEND_URL_API,
  };
} else {
  config = {
    frontendurl: LIVE_FRONTEND_URL,
    backendurl: LIVE_BACKEND_URL_API,
  };
}

export default config;
