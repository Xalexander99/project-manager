import os from "os";
import path from "path";

// La sesión guardada es una cookie válida por 30 días: se guarda FUERA de la
// carpeta del proyecto (que está en OneDrive) para que no se sincronice a la nube.
const baseDir = process.env.LOCALAPPDATA ?? path.join(os.homedir(), ".cache");

export const AUTH_FILE = path.join(baseDir, "alex-app-playwright", "session.json");
