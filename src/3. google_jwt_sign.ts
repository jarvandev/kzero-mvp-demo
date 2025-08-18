export const CLIENT_ID =
"560629365517-mt9j9arflcgi35i8hpoptr66qgo1lmfm.apps.googleusercontent.com"
// export const REDIRECT_URI = "https://sui-zklogin.vercel.app/";
export const REDIRECT_URI = "http://localhost:5173/"

export function send_to_google(
    nonce: string,
 ): string {
    const params = new URLSearchParams({
        client_id: CLIENT_ID,
        redirect_uri: REDIRECT_URI,
        response_type: "id_token",
        scope: "openid",
        nonce: nonce,
      });
      const loginURL = `https://accounts.google.com/o/oauth2/v2/auth?${params}`;

    return loginURL;
}