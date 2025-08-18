import { jwtDecode } from "jwt-decode";


export function parse_jwt_token(
    jwt_token: string,
 ): string {
    const decodedJwt = jwtDecode(jwt_token);
    return `${JSON.stringify(decodedJwt, null, 2)}`
}
